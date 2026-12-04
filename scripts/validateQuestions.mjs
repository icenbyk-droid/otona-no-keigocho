import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

function loadQuestionsModule(relPath, exportName) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    require: () => ({}),
  };
  vm.runInNewContext(outputText, sandbox, { filename: fullPath });
  return mod.exports[exportName];
}

const EXPECTED_COUNTS = {
  basics: { count: 50, isPremium: false },
  office_phone: { count: 50, isPremium: false },
  email_chat: { count: 30, isPremium: true },
  sales_negotiation: { count: 25, isPremium: true },
  apology_refusal: { count: 25, isPremium: true },
  executive_ceremony: { count: 20, isPremium: true },
};

const RED_FLAG_PATTERNS = [
  { name: '二重敬語(おっしゃられ)', regex: /おっしゃられ/ },
  { name: '二重敬語(ご覧になられ)', regex: /ご覧になられ/ },
  { name: '二重敬語(お帰りになられ)', regex: /お帰りになられ/ },
  { name: '二重敬語(お座りになられ)', regex: /お座りになられ/ },
  { name: '二重敬語(お待ちになられ)', regex: /お待ちになられ/ },
  { name: '誤用(拝見させ)', regex: /拝見させ/ },
  { name: '誤用(ご存じして)', regex: /ご存じして/ },
  { name: '二重敬語(お伺いさせて)', regex: /お伺いさせて/ },
  { name: 'バイト敬語(よろしかったでしょうか)', regex: /よろしかったでしょうか/ },
  { name: '誤用(ご苦労様)', regex: /ご苦労様/ },
];

const ALL_QUESTIONS = [
  ...loadQuestionsModule('src/data/questions/basics.ts', 'BASICS_QUESTIONS'),
  ...loadQuestionsModule('src/data/questions/officePhone.ts', 'OFFICE_PHONE_QUESTIONS'),
  ...loadQuestionsModule('src/data/questions/emailChat.ts', 'EMAIL_CHAT_QUESTIONS'),
  ...loadQuestionsModule('src/data/questions/salesNegotiation.ts', 'SALES_NEGOTIATION_QUESTIONS'),
  ...loadQuestionsModule('src/data/questions/apologyRefusal.ts', 'APOLOGY_REFUSAL_QUESTIONS'),
  ...loadQuestionsModule('src/data/questions/executiveCeremony.ts', 'EXECUTIVE_CEREMONY_QUESTIONS'),
];

let failures = 0;
let warnings = 0;

function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  failures += 1;
}

function warn(msg) {
  console.warn(`[WARN] ${msg}`);
  warnings += 1;
}

if (ALL_QUESTIONS.length !== 200) {
  fail(`Expected 200 total questions, found ${ALL_QUESTIONS.length}`);
}

const byCategory = new Map();
const idSet = new Set();
const promptMap = new Map();
const answerDist = { A: 0, B: 0, C: 0, D: 0 };
const difficultyDist = { 1: 0, 2: 0, 3: 0 };
let freeCount = 0;
let premiumCount = 0;

for (const q of ALL_QUESTIONS) {
  if (idSet.has(q.id)) fail(`Duplicate question ID: ${q.id}`);
  idSet.add(q.id);

  if (promptMap.has(q.prompt)) {
    warn(`Identical prompt in ${promptMap.get(q.prompt)} and ${q.id}: "${q.prompt}"`);
  } else {
    promptMap.set(q.prompt, q.id);
  }

  const expected = EXPECTED_COUNTS[q.categoryId];
  if (!expected) {
    fail(`${q.id}: unknown categoryId "${q.categoryId}"`);
  } else if (q.isPremium !== expected.isPremium) {
    fail(`${q.id}: isPremium=${q.isPremium} does not match category expectation (${expected.isPremium})`);
  }

  byCategory.set(q.categoryId, (byCategory.get(q.categoryId) ?? 0) + 1);
  if (q.isPremium) premiumCount += 1;
  else freeCount += 1;

  if (![1, 2, 3].includes(q.difficulty)) {
    fail(`${q.id}: invalid difficulty ${q.difficulty}`);
  } else {
    difficultyDist[q.difficulty] += 1;
  }

  for (const field of ['situation', 'prompt', 'keigoTag', 'keigoDirection', 'takeaway']) {
    if (!q[field] || String(q[field]).trim().length === 0) {
      fail(`${q.id}: empty field "${field}"`);
    }
  }

  if (!Array.isArray(q.choices) || q.choices.length !== 4) {
    fail(`${q.id}: must have exactly 4 choices`);
    continue;
  }

  const choiceIds = q.choices.map((c) => c.id).join('');
  if (choiceIds !== 'ABCD') {
    fail(`${q.id}: choice IDs must be A,B,C,D (got ${choiceIds})`);
  }

  const choiceTexts = new Set();
  const correctChoices = [];

  for (const c of q.choices) {
    if (!c.text || c.text.trim().length === 0) fail(`${q.id}.${c.id}: empty choice text`);
    if (!c.reason || c.reason.trim().length === 0) fail(`${q.id}.${c.id}: empty choice reason`);
    if (choiceTexts.has(c.text.trim())) {
      fail(`${q.id}.${c.id}: duplicate choice text "${c.text}"`);
    }
    choiceTexts.add(c.text.trim());

    if (c.isCorrect) {
      correctChoices.push(c);
      answerDist[c.id] += 1;

      for (const rf of RED_FLAG_PATTERNS) {
        if (rf.regex.test(c.text)) {
          warn(`${q.id}.${c.id}: correct answer matches red-flag "${rf.name}": "${c.text}"`);
        }
      }
    }
  }

  if (correctChoices.length !== 1) {
    fail(`${q.id}: expected 1 correct choice, found ${correctChoices.length}`);
  }
}

for (const [catId, meta] of Object.entries(EXPECTED_COUNTS)) {
  const actual = byCategory.get(catId) ?? 0;
  if (actual !== meta.count) {
    fail(`Category ${catId}: expected ${meta.count} questions, found ${actual}`);
  }
}

if (freeCount !== 100 || premiumCount !== 100) {
  fail(`Expected 100 free / 100 premium, found ${freeCount} free / ${premiumCount} premium`);
}

console.log('=== 200-Question Bank Validation Report ===');
console.log(`Total: ${ALL_QUESTIONS.length} (Free: ${freeCount}, Premium: ${premiumCount})`);
console.log('By category:', Object.fromEntries(byCategory));
console.log('Answer balance:', answerDist);
console.log('Difficulty mix:', difficultyDist);
console.log(`Warnings: ${warnings}, Failures: ${failures}`);

if (failures > 0) {
  process.exit(1);
}
console.log('PASS: All 200 questions passed structural & linguistic QA checks.');
