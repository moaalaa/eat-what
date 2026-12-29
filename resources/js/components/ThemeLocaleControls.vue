<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3';
import { Globe, Monitor, Moon, Sun } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme, type ThemePreference } from '@/composables/useTheme';
import type { AppLocale } from '@/types/global';
import localeRoutes from '@/wayfinder/routes/locale';

const { t } = useI18n();
const page = usePage();
const { preference, setTheme } = useTheme();

const currentLocale = computed<AppLocale>(() =>
    page.props.locale === 'ar' ? 'ar' : 'en',
);

const currentThemeIcon = computed(() => {
    if (preference.value === 'dark') {
        return Moon;
    }

    if (preference.value === 'light') {
        return Sun;
    }

    return Monitor;
});

function chooseTheme(next: ThemePreference): void {
    setTheme(next);
}

function chooseLocale(next: AppLocale): void {
    if (next === currentLocale.value) {
        return;
    }

    router.post(
        localeRoutes.update.url(),
        { locale: next },
        { preserveScroll: true },
    );
}
</script>

<template>
    <div class="inline-flex items-center gap-1">
        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-11"
                    :aria-label="t('theme.label')"
                >
                    <component :is="currentThemeIcon" aria-hidden="true" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>{{ t('theme.label') }}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem @select="chooseTheme('light')">
                        <Sun aria-hidden="true" />
                        <span>{{ t('theme.light') }}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem @select="chooseTheme('dark')">
                        <Moon aria-hidden="true" />
                        <span>{{ t('theme.dark') }}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem @select="chooseTheme('system')">
                        <Monitor aria-hidden="true" />
                        <span>{{ t('theme.system') }}</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <Button
                    variant="ghost"
                    class="min-h-11 gap-2 px-3"
                    :aria-label="t('language.label')"
                >
                    <Globe aria-hidden="true" />
                    <span class="text-sm font-medium">
                        {{ currentLocale === 'ar' ? 'AR' : 'EN' }}
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>{{ t('language.label') }}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem @select="chooseLocale('en')">
                        <span>{{ t('language.en') }}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem @select="chooseLocale('ar')">
                        <span>{{ t('language.ar') }}</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    </div>
</template>
