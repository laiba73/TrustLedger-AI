import { describe, expect, it } from 'vitest';
import { parseVoiceText } from '@/lib/voice';

describe('parseVoiceText — accepts real commands', () => {
  const cases: Array<[string, { name: string; amount: number; type: 'udhaar' | 'payment' }]> = [
    // English / Roman Urdu — udhaar
    ['Ali ko 500 ka udhaar diya', { name: 'Ali', amount: 500, type: 'udhaar' }],
    ['Fatima udhaar 500', { name: 'Fatima', amount: 500, type: 'udhaar' }],
    ['Ali 500', { name: 'Ali', amount: 500, type: 'udhaar' }],
    ['Ali Raza ne 1200 rupees udhaar liya', { name: 'Ali Raza', amount: 1200, type: 'udhaar' }],
    ['Ali 800 credit', { name: 'Ali', amount: 800, type: 'udhaar' }],
    ['Ali 700 khareeda', { name: 'Ali', amount: 700, type: 'udhaar' }],
    ['Ali ne 500 diya', { name: 'Ali', amount: 500, type: 'udhaar' }],
    ['Ali 500 rupay diye', { name: 'Ali', amount: 500, type: 'udhaar' }],
    // English / Roman Urdu — payment
    ['Ali paid 300', { name: 'Ali', amount: 300, type: 'payment' }],
    ['Bilal ko 1,500 ada kiye', { name: 'Bilal', amount: 1500, type: 'payment' }],
    ['Usman ne 250 payment kiya', { name: 'Usman', amount: 250, type: 'payment' }],
    ['Ayesha 400 wasool', { name: 'Ayesha', amount: 400, type: 'payment' }],
    ['Ayesha 400 vasool hue', { name: 'Ayesha', amount: 400, type: 'payment' }],
    ['Ali 120.50 paid', { name: 'Ali', amount: 120.5, type: 'payment' }],
    ['Ali 500 adaigi', { name: 'Ali', amount: 500, type: 'payment' }],
    // Urdu script
    ['علی 500 ادھار', { name: 'علی', amount: 500, type: 'udhaar' }],
    ['علی کو 500 ادھار', { name: 'علی', amount: 500, type: 'udhaar' }],
    ['علی 500 رقم ادا', { name: 'علی', amount: 500, type: 'payment' }],
    ['علی 800 پیسے وصول', { name: 'علی', amount: 800, type: 'payment' }],
  ];

  it.each(cases)('%s', (text, expected) => {
    expect(parseVoiceText(text)).toEqual(expected);
  });
});

describe('parseVoiceText — name handling', () => {
  it('keeps at most the last three name words before the number', () => {
    expect(parseVoiceText('Sara Khan Bibi Ahmed 900 udhaar')).toEqual({
      name: 'Khan Bibi Ahmed',
      amount: 900,
      type: 'udhaar',
    });
  });

  it('prefers payment keywords when both payment and udhaar words appear', () => {
    expect(parseVoiceText('Ali 500 udhaar paid')?.type).toBe('payment');
  });

  it('does not treat "rupay" as the English word "pay"', () => {
    expect(parseVoiceText('Ali 500 rupay diye')?.type).toBe('udhaar');
  });
});

describe('parseVoiceText — rejects unusable input', () => {
  it.each(['', '   ', 'Ali udhaar', '500 udhaar', 'Ali 0 udhaar', 'Fatima paid', 'udhaar 500'])(
    'returns null for %j',
    (text) => {
      expect(parseVoiceText(text)).toBeNull();
    },
  );
});
