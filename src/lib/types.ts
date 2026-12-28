export type Lang = 'en' | 'ur';
export type Plan = 'free' | 'pro' | 'business';
export type EntryType = 'udhaar' | 'payment';
export type RiskLevel = 'green' | 'yellow' | 'red';
export type RiskReasonCode =
  | 'settled'
  | 'ok'
  | 'over30'
  | 'overLimit'
  | 'over14'
  | 'near80';

export interface Entry {
  id: string;
  customerId: string;
  type: EntryType;
  amount: number;
  date: string; // yyyy-mm-dd
  note: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  creditLimit: number;
  createdAt: string;
}

export interface RiskResult {
  level: RiskLevel;
  reason: RiskReasonCode;
  days: number;
  percentOfLimit: number | null;
  balance: number;
}

export interface VoiceDraft {
  customerName: string;
  amount: number;
  type: EntryType;
  date: string;
  note: string;
  matchedCustomerId: string | null;
}
