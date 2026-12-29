import { createInertiaApp, router } from '@inertiajs/vue3';
import { initializeTheme } from '@/composables/useTheme';
import { applyDocumentLocale, createAppI18n, normalizeLocale } from '@/i18n';

const appName = import.meta.env.VITE_APP_NAME || 'EatWhat';

initializeTheme();

const initialLocale = normalizeLocale(document.documentElement.lang);
const i18n = createAppI18n(initialLocale);
applyDocumentLocale(initialLocale);

function syncLocale(locale: unknown): void {
    const nextLocale = normalizeLocale(locale);
    i18n.global.locale.value = nextLocale;
    applyDocumentLocale(nextLocale);
}

router.on('navigate', (event) => {
    syncLocale(event.detail.page.props.locale);
});

router.on('success', (event) => {
    syncLocale(event.detail.page.props.locale);
});

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    withApp: (app) => {
        app.use(i18n);

        app.directive('focus', {
            mounted: (el: HTMLElement, shouldFocus) => {
                if (shouldFocus.value !== false) {
                    el.focus();
                }
            },
        });
    },
    progress: {
        color: '#166534',
    },
});
