import type { RiskLevel } from './types';

export interface ReminderTone {
  key: 'friendly' | 'firm' | 'formal';
  labelKey: string;
}

export function tonesForRisk(risk: RiskLevel): ReminderTone[] {
  if (risk === 'red') return [{ key: 'firm', labelKey: 'firm' }, { key: 'formal', labelKey: 'formal' }, { key: 'friendly', labelKey: 'friendly' }];
  if (risk === 'yellow') return [{ key: 'formal', labelKey: 'formal' }, { key: 'firm', labelKey: 'firm' }, { key: 'friendly', labelKey: 'friendly' }];
  return [{ key: 'friendly', labelKey: 'friendly' }, { key: 'formal', labelKey: 'formal' }, { key: 'firm', labelKey: 'firm' }];
}

export function buildReminder(opts: {
  tone: 'friendly' | 'firm' | 'formal';
  shopName: string;
  customerName: string;
  balance: number;
  days: number;
}): string {
  const { tone, shopName, customerName, balance, days } = opts;
  const first = customerName.split(' ')[0] || customerName;
  const amt = `Rs ${Math.round(balance).toLocaleString('en-PK')}`;

  if (tone === 'friendly') {
    return `Assalam-o-Alaikum ${first}! Hope you are doing well. This is a gentle reminder from ${shopName} that Rs ${amt} is pending on your udhaar account. Pay whenever it is convenient. Thank you for your trust!`;
  }
  if (tone === 'firm') {
    return `Assalam-o-Alaikum ${first}. This is a firm reminder from ${shopName}: Rs ${amt} has been outstanding for ${days} days. Kindly clear this balance within the next 3 days so your credit stays active. Contact us if there is a problem.`;
  }
  return `Dear ${customerName}, this is a formal notice from ${shopName}. Your outstanding balance of ${amt} (pending for ${days} days) requires settlement. Please clear the amount at your earliest convenience to avoid interruption of credit facilities. Regards, ${shopName}.`;
}

// 03XXXXXXXXX -> 923XXXXXXXXX ; passes through numbers already in intl form
export function toWaNumber(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('92') && digits.length >= 12) return digits;
  if (digits.startsWith('3') && digits.length === 10) return '92' + digits;
  if (digits.startsWith('03') && digits.length === 11) return '92' + digits.slice(1);
  if (digits.length >= 10) return digits; // best effort for other formats
  return null;
}

export function waLink(phone: string, message: string): string {
  const n = toWaNumber(phone);
  const text = encodeURIComponent(message);
  return n ? `https://wa.me/${n}?text=${text}` : `https://wa.me/?text=${text}`;
}
