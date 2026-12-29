import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { initializeTheme, setTheme, useTheme } from '@/composables/useTheme';

describe('useTheme', () => {
    beforeEach(() => {
        window.localStorage.clear();
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = '';
        document.head.innerHTML = '<meta name="theme-color" content="#FAFAF5">';
    });

    it('switches to dark and light themes and persists preference', () => {
        const { preference } = useTheme();

        setTheme('dark');
        expect(preference.value).toBe('dark');
        expect(window.localStorage.getItem('eatwhat_theme')).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
        expect(document.documentElement.style.colorScheme).toBe('dark');
        expect(
            document
                .querySelector('meta[name="theme-color"]')
                ?.getAttribute('content'),
        ).toBe('#111613');

        setTheme('light');
        expect(preference.value).toBe('light');
        expect(window.localStorage.getItem('eatwhat_theme')).toBe('light');
        expect(document.documentElement.classList.contains('dark')).toBe(false);
        expect(document.documentElement.style.colorScheme).toBe('light');
        expect(
            document
                .querySelector('meta[name="theme-color"]')
                ?.getAttribute('content'),
        ).toBe('#FAFAF5');
    });

    it('follows system preference when set to system', () => {
        const listeners: Array<() => void> = [];
        let matches = true;

        vi.stubGlobal('matchMedia', () => ({
            get matches() {
                return matches;
            },
            media: '(prefers-color-scheme: dark)',
            addEventListener: (_event: string, cb: () => void) => {
                listeners.push(cb);
            },
            removeEventListener: vi.fn(),
        }));

        window.localStorage.setItem('eatwhat_theme', 'system');
        initializeTheme();

        expect(document.documentElement.classList.contains('dark')).toBe(true);

        matches = false;
        listeners.forEach((cb) => cb());

        expect(document.documentElement.classList.contains('dark')).toBe(false);

        vi.unstubAllGlobals();
    });
});
