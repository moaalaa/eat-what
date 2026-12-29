<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import {
    BookOpen,
    CalendarDays,
    Palette,
    Settings,
    ShoppingCart,
    Warehouse,
} from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import AppLayout from '@/layouts/AppLayout.vue';
import { uiShowcase } from '@/wayfinder/routes';
import settingsRoutes from '@/wayfinder/routes/settings';

const { t, locale } = useI18n();
const page = usePage();

const userName = computed(() => page.props.auth.user?.name ?? '');
const isProduction = import.meta.env.PROD;

const formattedDate = computed(() =>
    new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    }).format(new Date()),
);

const upcomingModules = computed(() => [
    {
        key: 'pantry',
        title: t('nav.pantry'),
        description: t('dashboard.pantryDesc'),
        stage: 4,
        icon: Warehouse,
    },
    {
        key: 'recipes',
        title: t('nav.recipes'),
        description: t('dashboard.recipesDesc'),
        stage: 5,
        icon: BookOpen,
    },
    {
        key: 'planner',
        title: t('nav.mealPlanner'),
        description: t('dashboard.plannerDesc'),
        stage: 6,
        icon: CalendarDays,
    },
    {
        key: 'shopping',
        title: t('nav.shoppingList'),
        description: t('dashboard.shoppingDesc'),
        stage: 6,
        icon: ShoppingCart,
    },
]);
</script>

<template>
    <AppLayout>
        <Head :title="t('nav.overview')" />

        <template #header-title>
            <span class="truncate text-sm font-medium text-muted-foreground">
                {{ formattedDate }}
            </span>
        </template>

        <section class="flex flex-col gap-2">
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">
                {{ t('dashboard.greeting', { name: userName }) }}
            </h1>
            <p class="max-w-2xl text-muted-foreground">
                {{ t('dashboard.subtitle') }}
            </p>
        </section>

        <Empty class="bg-card">
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Warehouse aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>{{ t('dashboard.emptyTitle') }}</EmptyTitle>
                <EmptyDescription>
                    {{ t('dashboard.emptyDescription') }}
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent
                class="flex flex-wrap items-center justify-center gap-3"
            >
                <Button as-child class="min-h-11 px-5">
                    <Link :href="settingsRoutes.index.url()">
                        <Settings aria-hidden="true" />
                        <span>{{ t('dashboard.openSettings') }}</span>
                    </Link>
                </Button>
                <Button
                    v-if="!isProduction"
                    as-child
                    variant="outline"
                    class="min-h-11 px-5"
                >
                    <Link :href="uiShowcase.url()">
                        <Palette aria-hidden="true" />
                        <span>{{ t('dashboard.openShowcase') }}</span>
                    </Link>
                </Button>
            </EmptyContent>
        </Empty>

        <section class="flex flex-col gap-4">
            <h2 class="text-lg font-semibold">
                {{ t('dashboard.roadmapHeading') }}
            </h2>
            <div class="grid gap-4 sm:grid-cols-2">
                <Card
                    v-for="mod in upcomingModules"
                    :key="mod.key"
                    class="border-0 bg-muted/60"
                >
                    <CardHeader class="gap-2">
                        <div class="flex items-center justify-between gap-2">
                            <span
                                class="inline-flex size-9 items-center justify-center rounded-lg bg-card text-primary"
                            >
                                <component
                                    :is="mod.icon"
                                    class="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <Badge variant="secondary">
                                {{
                                    t('dashboard.stageBadge', {
                                        stage: mod.stage,
                                    })
                                }}
                            </Badge>
                        </div>
                        <CardTitle class="text-base">{{ mod.title }}</CardTitle>
                        <CardDescription>
                            {{ mod.description }}
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        </section>
    </AppLayout>
</template>
