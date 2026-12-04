import { Category } from '../types/quiz';

export const CATEGORIES: Category[] = [
  {
    id: 'basics',
    title: '尊敬語・謙譲語の基本',
    subtitle: '動作主の取り違え・二重敬語・ウチとソト',
    isPremium: false,
    plannedTotal: 50,
    iconName: 'book-outline',
    accentLabel: '基礎',
  },
  {
    id: 'office_phone',
    title: '社内・電話・来客対応',
    subtitle: '上司への報告・取り次ぎ・応接マナー',
    isPremium: false,
    plannedTotal: 50,
    iconName: 'call-outline',
    accentLabel: '実務',
  },
  {
    id: 'email_chat',
    title: 'メール・チャット実践',
    subtitle: '確認依頼・催促・添付・結びの表現',
    isPremium: true,
    plannedTotal: 30,
    iconName: 'mail-outline',
    accentLabel: '文書',
  },
  {
    id: 'sales_negotiation',
    title: '営業・商談・交渉',
    subtitle: 'アポ調整・条件提案・ヒアリングの品格',
    isPremium: true,
    plannedTotal: 25,
    iconName: 'briefcase-outline',
    accentLabel: '商談',
  },
  {
    id: 'apology_refusal',
    title: '謝罪・お断り・クッション言葉',
    subtitle: '角を立てない断り方・誠意あるお詫び',
    isPremium: true,
    plannedTotal: 25,
    iconName: 'shield-checkmark-outline',
    accentLabel: '対応',
  },
  {
    id: 'executive_ceremony',
    title: '管理職・冠婚葬祭・難関敬語',
    subtitle: '役員対応・祝辞・誤用されやすい難表現',
    isPremium: true,
    plannedTotal: 20,
    iconName: 'ribbon-outline',
    accentLabel: '上級',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<Category['id'], Category>;
