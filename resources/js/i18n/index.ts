import { createI18n } from 'vue-i18n';
import type { AppLocale } from '@/types/global';
import { ar } from './messages/ar';
import { en } from './messages/en';

export const messages = { en, ar };

export function normalizeLocale(locale: unknown): AppLocale {
    return locale === 'ar' ? 'ar' : 'en';
}

export function applyDocumentLocale(locale: AppLocale): void {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
}

export function createAppI18n(initialLocale: AppLocale = 'en') {
    return createI18n({
        legacy: false,
        locale: initialLocale,
        fallbackLocale: 'en',
        messages,
    });
}
