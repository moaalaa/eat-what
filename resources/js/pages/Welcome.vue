<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { BookOpen, CalendarDays, ShoppingCart, Warehouse } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import EatWhatLogo from '@/components/EatWhatLogo.vue';
import ThemeLocaleControls from '@/components/ThemeLocaleControls.vue';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home, login, register, uiShowcase } from '@/wayfinder/routes';

const { t } = useI18n();
const page = usePage();

const isAuthenticated = computed(() => page.props.auth.user !== null);
const isProduction = import.meta.env.PROD;

const questions = computed(() => [
    {
        key: 'q1',
        title: t('welcome.q1Title'),
        body: t('welcome.q1Body'),
        icon: Warehouse,
    },
    {
        key: 'q2',
        title: t('welcome.q2Title'),
        body: t('welcome.q2Body'),
        icon: BookOpen,
    },
    {
        key: 'q3',
        title: t('welcome.q3Title'),
        body: t('welcome.q3Body'),
        icon: CalendarDays,
    },
    {
        key: 'q4',
        title: t('welcome.q4Title'),
        body: t('welcome.q4Body'),
        icon: ShoppingCart,
    },
]);
</script>

<template>
    <div class="flex min-h-screen flex-col bg-background text-foreground">
        <Head :title="t('app.name')" />

        <a
            href="#main-content"
            class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
            {{ t('app.skipToMain') }}
        </a>

        <header
            class="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
        >
            <Link
                :href="home.url()"
                class="inline-flex min-h-11 items-center rounded-md"
            >
                <EatWhatLogo size="md" />
            </Link>
            <div class="flex items-center gap-2">
                <ThemeLocaleControls />
                <Button
                    v-if="!isAuthenticated"
                    as-child
                    variant="ghost"
                    class="min-h-11"
                >
                    <Link :href="login.url()">{{ t('welcome.signIn') }}</Link>
                </Button>
                <Button v-if="isAuthenticated" as-child class="min-h-11">
                    <Link :href="home.url()">{{
                        t('welcome.openKitchen')
                    }}</Link>
                </Button>
            </div>
        </header>

        <main
            id="main-content"
            class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16"
        >
            <section class="flex max-w-2xl flex-col items-start gap-6">
                <h1
                    class="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl"
                >
                    {{ t('welcome.headline') }}
                </h1>
                <p
                    class="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
                >
                    {{ t('welcome.description') }}
                </p>
                <div class="flex flex-wrap items-center gap-3">
                    <Button
                        v-if="!isAuthenticated"
                        as-child
                        class="min-h-12 px-6"
                    >
                        <Link :href="register.url()">
                            {{ t('welcome.createAccount') }}
                        </Link>
                    </Button>
                    <Button
                        v-if="!isAuthenticated"
                        as-child
                        variant="outline"
                        class="min-h-12 px-6"
                    >
                        <Link :href="login.url()">{{
                            t('welcome.signIn')
                        }}</Link>
                    </Button>
                    <Button
                        v-if="isAuthenticated"
                        as-child
                        class="min-h-12 px-6"
                    >
                        <Link :href="home.url()">
                            {{ t('welcome.openKitchen') }}
                        </Link>
                    </Button>
                    <Button
                        v-if="!isProduction"
                        as-child
                        variant="ghost"
                        class="min-h-12 px-4"
                    >
                        <Link :href="uiShowcase.url()">
                            {{ t('welcome.showcase') }}
                        </Link>
                    </Button>
                </div>
            </section>

            <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card
                    v-for="item in questions"
                    :key="item.key"
                    class="border-0 bg-card shadow-xs"
                >
                    <CardHeader class="gap-3">
                        <span
                            class="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"
                        >
                            <component
                                :is="item.icon"
                                class="size-5"
                                aria-hidden="true"
                            />
                        </span>
                        <CardTitle class="text-base">{{
                            item.title
                        }}</CardTitle>
                        <CardDescription class="leading-relaxed">
                            {{ item.body }}
                        </CardDescription>
                    </CardHeader>
                </Card>
            </section>
        </main>
    </div>
</template>
