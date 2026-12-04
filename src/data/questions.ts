import { Question } from '../types/quiz';
import { BASICS_QUESTIONS } from './questions/basics';
import { OFFICE_PHONE_QUESTIONS } from './questions/officePhone';
import { EMAIL_CHAT_QUESTIONS } from './questions/emailChat';
import { SALES_NEGOTIATION_QUESTIONS } from './questions/salesNegotiation';
import { APOLOGY_REFUSAL_QUESTIONS } from './questions/apologyRefusal';
import { EXECUTIVE_CEREMONY_QUESTIONS } from './questions/executiveCeremony';

export const QUESTIONS: Question[] = [
  ...BASICS_QUESTIONS,
  ...OFFICE_PHONE_QUESTIONS,
  ...EMAIL_CHAT_QUESTIONS,
  ...SALES_NEGOTIATION_QUESTIONS,
  ...APOLOGY_REFUSAL_QUESTIONS,
  ...EXECUTIVE_CEREMONY_QUESTIONS,
];

export function getQuestionsByCategory(categoryId: Question['categoryId']): Question[] {
  return QUESTIONS.filter((q) => q.categoryId === categoryId);
}

export function getFreeQuestions(): Question[] {
  return QUESTIONS.filter((q) => !q.isPremium);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}
