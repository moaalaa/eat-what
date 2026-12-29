import { ref } from 'vue';

export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'eatwhat_theme';
const LIGHT_THEME_COLOR = '#FAFAF5';
const DARK_THEME_COLOR = '#111613';

const preference = ref<ThemePreference>('system');
let mediaQuery: MediaQueryList | null = null;
let listenerAttached = false;

function readStoredPreference(): ThemePreference {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
            return stored;
        }
    } catch {
        // Ignore storage errors (private mode / restricted environments).
    }

    return 'system';
}

function resolveIsDark(pref: ThemePreference): boolean {
    if (pref === 'dark') {
        return true;
    }

    if (pref === 'light') {
        return false;
    }

    if (typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    return false;
}

export function applyTheme(pref: ThemePreference): void {
    const isDark = resolveIsDark(pref);

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute(
            'content',
            isDark ? DARK_THEME_COLOR : LIGHT_THEME_COLOR,
        );
    }
}

function handleSystemChange(): void {
    if (preference.value === 'system') {
        applyTheme('system');
    }
}

export function initializeTheme(): void {
    preference.value = readStoredPreference();
    applyTheme(preference.value);

    if (!listenerAttached && typeof window.matchMedia === 'function') {
        mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', handleSystemChange);
        listenerAttached = true;
    }
}

export function setTheme(next: ThemePreference): void {
    preference.value = next;

    try {
        window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
        // Ignore storage errors.
    }

    applyTheme(next);
}

export function useTheme() {
    return {
        preference,
        setTheme,
        initializeTheme,
    };
}
