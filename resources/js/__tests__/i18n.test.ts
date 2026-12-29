import { describe, expect, it } from 'vite-plus/test';
import { applyDocumentLocale, messages, normalizeLocale } from '@/i18n';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
    const keys: string[] = [];

    for (const [key, value] of Object.entries(obj)) {
        const next = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object') {
            keys.push(...collectKeys(value as Record<string, unknown>, next));
        } else {
            keys.push(next);
        }
    }

    return keys.sort();
}

describe('i18n', () => {
    it('keeps identical translation keys across en and ar catalogs', () => {
        expect(collectKeys(messages.ar)).toEqual(collectKeys(messages.en));
    });

    it('normalizes unsupported locales to en', () => {
        expect(normalizeLocale('ar')).toBe('ar');
        expect(normalizeLocale('en')).toBe('en');
        expect(normalizeLocale('fr')).toBe('en');
        expect(normalizeLocale(null)).toBe('en');
    });

    it('updates html lang and dir attributes for LTR and RTL', () => {
        applyDocumentLocale('ar');
        expect(document.documentElement.lang).toBe('ar');
        expect(document.documentElement.dir).toBe('rtl');

        applyDocumentLocale('en');
        expect(document.documentElement.lang).toBe('en');
        expect(document.documentElement.dir).toBe('ltr');
    });
});
