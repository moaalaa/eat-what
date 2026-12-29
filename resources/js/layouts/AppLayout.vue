<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3';
import {
    BookOpen,
    CalendarDays,
    Home,
    LogOut,
    Palette,
    Settings,
    ShoppingCart,
    User,
    Warehouse,
} from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import 'vue-sonner/style.css';
import EatWhatLogo from '@/components/EatWhatLogo.vue';
import ThemeLocaleControls from '@/components/ThemeLocaleControls.vue';
import { Badge } from '@/components/ui/badge';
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
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import { home, logout, uiShowcase } from '@/wayfinder/routes';
import settingsRoutes from '@/wayfinder/routes/settings';

const { t } = useI18n();
const page = usePage();

const user = computed(() => page.props.auth.user);
const isProduction = import.meta.env.PROD;

const currentPath = computed(() => page.url.split('?')[0] ?? '/');

const navItems = computed(() => [
    {
        key: 'overview',
        label: t('nav.overview'),
        href: home.url(),
        icon: Home,
        active: currentPath.value === '/',
        enabled: true,
    },
    {
        key: 'pantry',
        label: t('nav.pantry'),
        href: null,
        icon: Warehouse,
        active: false,
        enabled: false,
    },
    {
        key: 'recipes',
        label: t('nav.recipes'),
        href: null,
        icon: BookOpen,
        active: false,
        enabled: false,
    },
    {
        key: 'mealPlanner',
        label: t('nav.mealPlanner'),
        href: null,
        icon: CalendarDays,
        active: false,
        enabled: false,
    },
    {
        key: 'shoppingList',
        label: t('nav.shoppingList'),
        href: null,
        icon: ShoppingCart,
        active: false,
        enabled: false,
    },
]);

const settingsActive = computed(() =>
    currentPath.value.startsWith('/settings'),
);
const showcaseActive = computed(() =>
    currentPath.value.startsWith('/ui-showcase'),
);

function signOut(): void {
    router.post(logout.url());
}
</script>

<template>
    <div class="flex min-h-screen bg-background text-foreground">
        <a
            href="#main-content"
            class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
            {{ t('app.skipToMain') }}
        </a>

        <!-- Desktop sidebar -->
        <aside
            class="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex"
            :aria-label="t('nav.primaryNav')"
        >
            <div class="flex h-16 items-center px-5">
                <Link
                    :href="home.url()"
                    class="inline-flex min-h-11 items-center rounded-md"
                >
                    <EatWhatLogo size="sm" />
                </Link>
            </div>

            <nav class="flex flex-1 flex-col gap-1 px-3 py-4">
                <template v-for="item in navItems" :key="item.key">
                    <Link
                        v-if="item.enabled && item.href"
                        :href="item.href"
                        :aria-current="item.active ? 'page' : undefined"
                        :class="
                            cn(
                                'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                                item.active
                                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground',
                            )
                        "
                    >
                        <component
                            :is="item.icon"
                            class="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span class="truncate">{{ item.label }}</span>
                    </Link>

                    <div
                        v-else
                        aria-disabled="true"
                        class="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground opacity-70"
                    >
                        <span class="flex min-w-0 items-center gap-3">
                            <component
                                :is="item.icon"
                                class="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span class="truncate">{{ item.label }}</span>
                        </span>
                        <Badge variant="secondary" class="shrink-0 text-[11px]">
                            {{ t('app.comingSoon') }}
                        </Badge>
                    </div>
                </template>
            </nav>

            <div class="flex flex-col gap-1 px-3 pb-4">
                <Separator class="mb-3" />

                <Link
                    v-if="!isProduction"
                    :href="uiShowcase.url()"
                    :aria-current="showcaseActive ? 'page' : undefined"
                    :class="
                        cn(
                            'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                            showcaseActive
                                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground',
                        )
                    "
                >
                    <Palette class="size-4 shrink-0" aria-hidden="true" />
                    <span class="truncate">{{ t('nav.uiShowcase') }}</span>
                </Link>

                <Link
                    v-if="user"
                    :href="settingsRoutes.index.url()"
                    :aria-current="settingsActive ? 'page' : undefined"
                    :class="
                        cn(
                            'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                            settingsActive
                                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground',
                        )
                    "
                >
                    <Settings class="size-4 shrink-0" aria-hidden="true" />
                    <span class="truncate">{{ t('nav.settings') }}</span>
                </Link>

                <DropdownMenu v-if="user">
                    <DropdownMenuTrigger as-child>
                        <Button
                            variant="ghost"
                            class="min-h-11 w-full justify-start gap-3 px-3 font-normal"
                            :aria-label="t('nav.accountMenu')"
                        >
                            <User class="size-4 shrink-0" aria-hidden="true" />
                            <span class="truncate text-sm font-medium">
                                {{ user.name }}
                            </span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" class="w-56">
                        <DropdownMenuLabel class="truncate">
                            {{ user.email }}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem as-child>
                                <Link :href="settingsRoutes.index.url()">
                                    <Settings aria-hidden="true" />
                                    <span>{{ t('nav.settings') }}</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                class="text-destructive focus:text-destructive"
                                @select="signOut"
                            >
                                <LogOut aria-hidden="true" />
                                <span>{{ t('nav.signOut') }}</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>

        <!-- Content column -->
        <div class="flex min-w-0 flex-1 flex-col">
            <header
                class="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 bg-background/95 px-4 backdrop-blur-sm sm:px-6"
            >
                <div class="flex min-w-0 items-center gap-3">
                    <Link
                        :href="home.url()"
                        class="inline-flex min-h-11 items-center rounded-md md:hidden"
                    >
                        <EatWhatLogo size="sm" :show-wordmark="false" />
                    </Link>
                    <slot name="header-title" />
                </div>

                <div class="flex shrink-0 items-center gap-1.5">
                    <slot name="sync-status" />
                    <ThemeLocaleControls />

                    <DropdownMenu v-if="user">
                        <DropdownMenuTrigger as-child>
                            <Button
                                variant="ghost"
                                size="icon"
                                class="size-11 md:hidden"
                                :aria-label="t('nav.accountMenu')"
                            >
                                <User aria-hidden="true" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" class="w-52">
                            <DropdownMenuLabel class="truncate">
                                {{ user.name }}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem as-child>
                                    <Link :href="settingsRoutes.index.url()">
                                        <Settings aria-hidden="true" />
                                        <span>{{ t('nav.settings') }}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    class="text-destructive focus:text-destructive"
                                    @select="signOut"
                                >
                                    <LogOut aria-hidden="true" />
                                    <span>{{ t('nav.signOut') }}</span>
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <main
                id="main-content"
                class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-2 pb-24 sm:px-6 md:pb-10"
            >
                <slot />
            </main>
        </div>

        <!-- Mobile bottom nav (5 primary destinations) -->
        <nav
            class="fixed inset-x-0 bottom-0 z-20 flex items-stretch justify-around bg-card/95 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--border)] backdrop-blur-sm md:hidden"
            :aria-label="t('nav.primaryNav')"
        >
            <template v-for="item in navItems" :key="item.key">
                <Link
                    v-if="item.enabled && item.href"
                    :href="item.href"
                    :aria-current="item.active ? 'page' : undefined"
                    :class="
                        cn(
                            'flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-medium',
                            item.active
                                ? 'text-primary'
                                : 'text-muted-foreground',
                        )
                    "
                >
                    <component
                        :is="item.icon"
                        class="size-5 shrink-0"
                        aria-hidden="true"
                    />
                    <span class="max-w-full truncate">{{ item.label }}</span>
                </Link>

                <span
                    v-else
                    aria-disabled="true"
                    class="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1 text-[11px] font-medium text-muted-foreground/60"
                >
                    <component
                        :is="item.icon"
                        class="size-5 shrink-0"
                        aria-hidden="true"
                    />
                    <span class="max-w-full truncate">{{ item.label }}</span>
                </span>
            </template>
        </nav>

        <Toaster position="bottom-right" />
    </div>
</template>
