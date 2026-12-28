import type { Lang } from './types';

type Dict = Record<string, { en: string; ur: string }>;

const D: Dict = {
  appName: { en: 'CreditLedger AI', ur: 'کریڈٹ لیجر اے آئی' },
  tagline: { en: 'Udhaar ledger for shopkeepers', ur: 'دکانداروں کے لیے اُدھار کھاتہ' },
  home: { en: 'Home', ur: 'ہوم' },
  customers: { en: 'Customers', ur: 'گاہک' },
  reports: { en: 'Reports', ur: 'رپورٹس' },
  totalOutstanding: { en: 'Total Outstanding', ur: 'کل بقایا' },
  activeDebtors: { en: 'Active Debtors', ur: 'قرض دار گاہک' },
  recoveryRating: { en: 'Recovery Rating', ur: 'وصولی کی شرح' },
  addCustomer: { en: 'Add Customer', ur: 'نیا گاہک' },
  editCustomer: { en: 'Edit Customer', ur: 'گاہک میں ترمیم' },
  search: { en: 'Search customers…', ur: 'گاہک تلاش کریں…' },
  name: { en: 'Name', ur: 'نام' },
  phone: { en: 'Phone', ur: 'فون' },
  creditLimit: { en: 'Credit Limit', ur: 'قرض کی حد' },
  balance: { en: 'Balance', ur: 'بیلنس' },
  udhaar: { en: 'Udhaar', ur: 'اُدھار' },
  payment: { en: 'Payment', ur: 'ادائیگی' },
  amount: { en: 'Amount', ur: 'رقم' },
  date: { en: 'Date', ur: 'تاریخ' },
  note: { en: 'Note', ur: 'نوٹ' },
  save: { en: 'Save', ur: 'محفوظ کریں' },
  cancel: { en: 'Cancel', ur: 'منسوخ' },
  delete: { en: 'Delete', ur: 'حذف کریں' },
  edit: { en: 'Edit', ur: 'ترمیم' },
  addEntry: { en: 'Add Entry', ur: 'اندراج شامل کریں' },
  history: { en: 'History', ur: 'سابقات' },
  risk: { en: 'Risk', ur: 'خطرہ' },
  noCustomers: { en: 'No customers yet', ur: 'ابھی کوئی گاہک نہیں' },
  noCustomersHint: { en: 'Add your first customer to start the ledger.', ur: 'کھاتہ شروع کرنے کے لیے پہلا گاہک شامل کریں۔' },
  noEntries: { en: 'No entries yet', ur: 'ابھی کوئی اندراج نہیں' },
  loadSampleData: { en: 'Load sample data', ur: 'نمونہ ڈیٹا لوڈ کریں' },
  sampleConfirm: { en: 'Add 6 sample customers with entries?', ur: '۶ نمونہ گاہک اور اندراجات شامل کریں؟' },
  remind: { en: 'Send Reminder', ur: 'یاد دہانی بھیجیں' },
  exportReport: { en: 'Export Report', ur: 'رپورٹ ایکسپورٹ کریں' },
  upgrade: { en: 'Upgrade to Pro ($2/month)', ur: 'پرو اپ گریڈ کریں ($2/ماہ)' },
  proActive: { en: 'PRO ACTIVE', ur: 'پرو فعال' },
  free: { en: 'Free', ur: 'مفت' },
  pro: { en: 'Pro', ur: 'پرو' },
  voiceEntry: { en: 'Voice Entry', ur: 'آواز سے اندراج' },
  listening: { en: 'Listening…', ur: 'سن رہا ہے…' },
  tapToSpeak: { en: 'Tap the mic and speak', ur: 'مائیک دبا کر بولیں' },
  confirmEntry: { en: 'Confirm Entry', ur: 'اندراج کی تصدیق' },
  customerName: { en: 'Customer name', ur: 'گاہک کا نام' },
  entryType: { en: 'Entry type', ur: 'اندراج کی قسم' },
  couldNotHear: { en: 'Could not hear clearly. Please try again or fill the form.', ur: 'آواز واضح نہیں تھی۔ دوبارہ کوشش کریں یا فارم بھریں۔' },
  micDenied: { en: 'Microphone permission was denied.', ur: 'مائیکروفون کی اجازت نہیں ملی۔' },
  notSupported: { en: 'Voice input is not supported on this device.', ur: 'اس ڈیوائس پر آواز کی سہولت دستیاب نہیں۔' },
  friendly: { en: 'Friendly', ur: 'دوستانہ' },
  firm: { en: 'Firm', ur: 'سخت' },
  formal: { en: 'Formal', ur: 'رسمی' },
  reminderMsg: { en: 'Reminder message (editable)', ur: 'یاد دہانی کا پیغام (قابلِ ترمیم)' },
  sendWhatsApp: { en: 'Send on WhatsApp', ur: 'واٹس ایپ پر بھیجیں' },
  csvExport: { en: 'Download CSV', ur: 'سی ایس وی ڈاؤن لوڈ کریں' },
  pdfExport: { en: 'Print / Save PDF', ur: 'پرنٹ / پی ڈی ایف محفوظ کریں' },
  proOnly: { en: 'PRO', ur: 'پرو' },
  proLockMsg: { en: 'Exports are a Pro feature.', ur: 'ایکسپورٹ صرف پرو صارفین کے لیے ہے۔' },
  overdueAmount: { en: 'Overdue amount (over 30 days)', ur: 'تاریخ گذشتہ رقم (۳۰ دن سے زیادہ)' },
  percentUsed: { en: '% of credit limit used', ur: 'قرض کی حد کا استعمال (%)' },
  priorityList: { en: 'Priority reminder list', ur: 'ترجیحی یاد دہانی فہرست' },
  noDebtors: { en: 'No one owes you money right now.', ur: 'ابھی کسی کے ذمے کچھ نہیں۔' },
  deleteConfirm: { en: 'Delete this customer and all their entries?', ur: 'یہ گاہک اور اس کے تمام اندراجات حذف کریں؟' },
  deleteEntryConfirm: { en: 'Delete this entry?', ur: 'یہ اندراج حذف کریں؟' },
  langToggle: { en: 'اردو', ur: 'English' },
  days: { en: 'days', ur: 'دن' },
  riskGreen: { en: 'Safe', ur: 'محفوظ' },
  riskYellow: { en: 'Warning', ur: 'انتباہ' },
  riskRed: { en: 'High Risk', ur: 'زیادہ خطرہ' },
  reasonSettled: { en: 'Balance cleared', ur: 'بیلنس صاف ہے' },
  reasonOk: { en: 'Recent activity, within limit', ur: 'حالیہ سرگرمی، حد کے اندر' },
  reasonOver30: { en: 'No payment for over 30 days', ur: '۳۰ دن سے زیادہ سے ادائیگی نہیں ہوئی' },
  reasonOverLimit: { en: 'Balance is over the credit limit', ur: 'بیلنس قرض کی حد سے زیادہ ہے' },
  reasonOver14: { en: 'No payment for over 14 days', ur: '۱۴ دن سے زیادہ سے ادائیگی نہیں ہوئی' },
  reasonNear80: { en: 'Balance is 80% or more of the credit limit', ur: 'بیلنس قرض کی حد کا ۸۰٪ یا زیادہ ہے' },
  topReminders: { en: 'Top customers to remind', ur: 'یاد دہانی کے لیے نمایاں گاہک' },
  simUpgrade: { en: 'Simulate Pro Upgrade (Demo)', ur: 'پرو اپ گریڈ آزمائیں (ڈیمو)' },
  comingSoon: { en: 'Coming soon', ur: 'جلد آ رہا ہے' },
  cloudBackup: { en: 'Cloud backup', ur: 'کلاؤڈ بیک اپ' },
  autoReminders: { en: 'Auto reminders', ur: 'خودکار یاد دہانی' },
  csvReady: { en: 'CSV downloaded', ur: 'سی ایس وی ڈاؤن لوڈ ہو گئی' },
  pdfNote: { en: 'Use your browser print dialog to save as PDF. Urdu text may not render in the PDF — English labels are used.', ur: 'پی ڈی ایف محفوظ کرنے کے لیے براؤزر کا پرنٹ ڈائیلاگ استعمال کریں۔ اردو متن پی ڈی ایف میں درست نہیں آسکتا — انگریزی لیبل استعمال ہوتے ہیں۔' },
  dataWarning: { en: 'Could not save data to this device. Check storage space / permissions.', ur: 'ڈیٹا اس ڈیوائس پر محفوظ نہیں ہو سکا۔ اسٹوریج کی جگہ/اجازت چیک کریں۔' },
  close: { en: 'Close', ur: 'بند کریں' },
  lastPayment: { en: 'Last payment', ur: 'آخری ادائیگی' },
  none: { en: 'None', ur: 'کوئی نہیں' },
  limitUsed: { en: 'of limit used', ur: 'حد استعمال ہوئی' },
  perMonth: { en: '/month', ur: '/ماہ' },
  proFeaturesExport: { en: 'CSV & PDF export', ur: 'سی ایس وی اور پی ڈی ایف ایکسپورٹ' },
  proFeaturesInsights: { en: 'Advanced risk insights', ur: 'جدید خطرہ تجزیہ' },
  proFeaturesPriority: { en: 'Priority WhatsApp reminder list', ur: 'ترجیحی واٹس ایپ یاد دہانی فہرست' },
  freeFeaturesLedger: { en: 'Full ledger & voice entry', ur: 'مکمل کھاتہ اور آواز اندراج' },
  freeFeaturesRisk: { en: 'Risk status', ur: 'خطرہ حالت' },
  freeFeaturesBasic: { en: 'Basic reminders', ur: 'بنیادی یاد دہانیاں' },
  choosePlan: { en: 'Choose your plan', ur: 'اپنا پلان منتخب کریں' },
  currentPlan: { en: 'Current plan', ur: 'موجودہ پلان' },
};

export function makeT(lang: Lang) {
  return (key: string): string => {
    const item = D[key];
    if (!item) return key;
    return lang === 'ur' ? item.ur : item.en;
  };
}

export type T = ReturnType<typeof makeT>;

export function isRTL(lang: Lang): boolean {
  return lang === 'ur';
}

// Digits used in Urdu locale display (keeps Western digits for clarity in ledger math)
export function fmtMoney(n: number): string {
  return `Rs ${Math.round(n).toLocaleString('en-PK')}`;
}
