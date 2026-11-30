import { describe, expect, it } from 'vitest';
import { EMAIL_TEXTS } from './emailTexts';

const { mn, en } = EMAIL_TEXTS;

describe('email texts', () => {
  it('names months in each language', () => {
    expect(en.month('2026-12')).toBe('December 2026');
    expect(mn.month('2026-12')).toBe('2026 оны 12-р сар');
  });

  it('gives the payment deadline in Ulaanbaatar time', () => {
    // 20:00 UTC on the 7th is already the 8th in Ulaanbaatar
    const dueBy = new Date('2026-12-07T20:00:00Z');
    expect(en.arrived(dueBy, 7).body).toContain('December 8');
    expect(mn.arrived(dueBy, 7).body).toContain('12-р сарын 8');
  });

  it('puts the details into both languages', () => {
    for (const t of [mn, en]) {
      expect(t.depositReceived('ABCD1234').subject).toContain('ABCD1234');
      expect(t.greeting('Bat')).toContain('Bat');
      expect(t.deliverTo('Khan-Uul', '99112233')).toMatch(/Khan-Uul.*99112233/);
      const invoice = t.invoice('Bat', '2026-12', 20, 5);
      expect(invoice.title).toContain('Bat');
      expect(invoice.subject).toContain(t.month('2026-12'));
      expect(invoice.deadline).toMatch(/20.*5/);
      expect(invoice.plan('Base')).toContain('Base');
    }
  });
});
