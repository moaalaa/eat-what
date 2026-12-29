<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import 'vue-sonner/style.css';
import EatWhatLogo from '@/components/EatWhatLogo.vue';
import ThemeLocaleControls from '@/components/ThemeLocaleControls.vue';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Toaster } from '@/components/ui/sonner';
import { home } from '@/wayfinder/routes';

const { t } = useI18n();
const page = usePage();

const flashStatus = computed(() => page.props.flash?.status ?? null);
const flashError = computed(() => page.props.flash?.error ?? null);
</script>

<template>
    <div class="flex min-h-screen flex-col bg-background text-foreground">
        <a
            href="#main-content"
            class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
            {{ t('app.skipToMain') }}
        </a>

        <header class="flex items-center justify-between px-4 py-4 sm:px-6">
            <Link
                :href="home.url()"
                class="inline-flex min-h-11 items-center rounded-md"
            >
                <EatWhatLogo size="sm" />
            </Link>
            <ThemeLocaleControls />
        </header>

        <main
            id="main-content"
            class="flex flex-1 flex-col items-center justify-center px-4 pb-12 sm:px-6"
        >
            <div class="flex w-full max-w-md flex-col gap-5">
                <Alert v-if="flashStatus" role="status" aria-live="polite">
                    <AlertDescription>{{ flashStatus }}</AlertDescription>
                </Alert>

                <Alert
                    v-if="flashError"
                    variant="destructive"
                    role="alert"
                    aria-live="assertive"
                >
                    <AlertDescription>{{ flashError }}</AlertDescription>
                </Alert>

                <slot />
            </div>
        </main>

        <Toaster position="bottom-right" />
    </div>
</template>
