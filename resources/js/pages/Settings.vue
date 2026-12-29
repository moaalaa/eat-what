<script setup lang="ts">
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import { LogOut, Monitor, Moon, Sun } from '@lucide/vue';
import { computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { toast } from 'vue-sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useTheme, type ThemePreference } from '@/composables/useTheme';
import AppLayout from '@/layouts/AppLayout.vue';
import type { AppLocale } from '@/types/global';
import { logout } from '@/wayfinder/routes';
import localeRoutes from '@/wayfinder/routes/locale';
import settingsPasswordRoutes from '@/wayfinder/routes/settings/password';
import settingsProfileRoutes from '@/wayfinder/routes/settings/profile';

const { t } = useI18n();
const page = usePage();
const { preference, setTheme } = useTheme();

const currentLocale = computed<AppLocale>(() =>
    page.props.locale === 'ar' ? 'ar' : 'en',
);
const appVersion = computed(() => String(page.props.appVersion ?? '0.1.0'));

const profileForm = useForm({
    name: page.props.auth.user?.name ?? '',
    email: page.props.auth.user?.email ?? '',
});

const passwordForm = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
});

function focusFirstInvalid(errors: Record<string, string | undefined>): void {
    void nextTick(() => {
        const firstKey = Object.keys(errors)[0];
        if (firstKey) {
            document.getElementById(firstKey)?.focus();
        }
    });
}

function handleThemeChange(value: unknown): void {
    if (value === 'light' || value === 'dark' || value === 'system') {
        setTheme(value as ThemePreference);
    }
}

function handleLocaleChange(value: unknown): void {
    if ((value === 'en' || value === 'ar') && value !== currentLocale.value) {
        router.post(
            localeRoutes.update.url(),
            { locale: value },
            { preserveScroll: true },
        );
    }
}

function saveProfile(): void {
    profileForm.patch(settingsProfileRoutes.update.url(), {
        preserveScroll: true,
        onSuccess: () => toast.success(t('settings.profileSaved')),
        onError: focusFirstInvalid,
    });
}

function savePassword(): void {
    passwordForm.put(settingsPasswordRoutes.update.url(), {
        preserveScroll: true,
        onSuccess: () => {
            passwordForm.reset();
            toast.success(t('settings.passwordSaved'));
        },
        onError: focusFirstInvalid,
    });
}

function signOut(): void {
    router.post(logout.url());
}
</script>

<template>
    <AppLayout>
        <Head :title="t('settings.title')" />

        <section class="flex flex-col gap-1.5">
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">
                {{ t('settings.title') }}
            </h1>
            <p class="text-muted-foreground">{{ t('settings.description') }}</p>
        </section>

        <div class="flex max-w-2xl flex-col gap-6">
            <!-- Preferences -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('settings.preferencesTitle') }}</CardTitle>
                    <CardDescription>
                        {{ t('settings.preferencesDescription') }}
                    </CardDescription>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <Field>
                        <FieldTitle id="theme-pref-label">
                            {{ t('theme.label') }}
                        </FieldTitle>
                        <ToggleGroup
                            :model-value="preference"
                            type="single"
                            variant="outline"
                            :spacing="2"
                            aria-labelledby="theme-pref-label"
                            class="flex-wrap"
                            @update:model-value="handleThemeChange"
                        >
                            <ToggleGroupItem
                                value="light"
                                class="min-h-11 gap-2 px-4"
                            >
                                <Sun class="size-4" aria-hidden="true" />
                                <span>{{ t('theme.light') }}</span>
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="dark"
                                class="min-h-11 gap-2 px-4"
                            >
                                <Moon class="size-4" aria-hidden="true" />
                                <span>{{ t('theme.dark') }}</span>
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="system"
                                class="min-h-11 gap-2 px-4"
                            >
                                <Monitor class="size-4" aria-hidden="true" />
                                <span>{{ t('theme.system') }}</span>
                            </ToggleGroupItem>
                        </ToggleGroup>
                        <FieldDescription>{{
                            t('settings.themeHelp')
                        }}</FieldDescription>
                    </Field>

                    <Field>
                        <FieldTitle id="locale-pref-label">
                            {{ t('language.label') }}
                        </FieldTitle>
                        <ToggleGroup
                            :model-value="currentLocale"
                            type="single"
                            variant="outline"
                            :spacing="2"
                            aria-labelledby="locale-pref-label"
                            @update:model-value="handleLocaleChange"
                        >
                            <ToggleGroupItem value="en" class="min-h-11 px-4">
                                {{ t('language.en') }}
                            </ToggleGroupItem>
                            <ToggleGroupItem value="ar" class="min-h-11 px-4">
                                {{ t('language.ar') }}
                            </ToggleGroupItem>
                        </ToggleGroup>
                        <FieldDescription>
                            {{ t('settings.languageHelp') }}
                        </FieldDescription>
                    </Field>
                </CardContent>
            </Card>

            <!-- Profile -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('settings.profileTitle') }}</CardTitle>
                    <CardDescription>
                        {{ t('settings.profileDescription') }}
                    </CardDescription>
                </CardHeader>
                <form novalidate @submit.prevent="saveProfile">
                    <CardContent>
                        <FieldGroup>
                            <Field
                                :data-invalid="
                                    !!profileForm.errors.name || undefined
                                "
                            >
                                <FieldLabel for="name">{{
                                    t('auth.name')
                                }}</FieldLabel>
                                <Input
                                    id="name"
                                    v-model="profileForm.name"
                                    type="text"
                                    autocomplete="name"
                                    class="min-h-11"
                                    :aria-invalid="
                                        !!profileForm.errors.name || undefined
                                    "
                                />
                                <FieldError v-if="profileForm.errors.name">
                                    {{ profileForm.errors.name }}
                                </FieldError>
                            </Field>

                            <Field
                                :data-invalid="
                                    !!profileForm.errors.email || undefined
                                "
                            >
                                <FieldLabel for="email">{{
                                    t('auth.email')
                                }}</FieldLabel>
                                <Input
                                    id="email"
                                    v-model="profileForm.email"
                                    type="email"
                                    autocomplete="email"
                                    class="min-h-11"
                                    :aria-invalid="
                                        !!profileForm.errors.email || undefined
                                    "
                                />
                                <FieldError v-if="profileForm.errors.email">
                                    {{ profileForm.errors.email }}
                                </FieldError>
                            </Field>
                        </FieldGroup>
                    </CardContent>
                    <CardFooter class="pt-6">
                        <Button
                            type="submit"
                            class="min-h-11 px-6"
                            :disabled="profileForm.processing"
                        >
                            <Spinner v-if="profileForm.processing" />
                            <span>
                                {{
                                    profileForm.processing
                                        ? t('settings.profileSaving')
                                        : t('settings.profileSave')
                                }}
                            </span>
                        </Button>
                    </CardFooter>
                </form>
            </Card>

            <!-- Password -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('settings.passwordTitle') }}</CardTitle>
                    <CardDescription>
                        {{ t('settings.passwordDescription') }}
                    </CardDescription>
                </CardHeader>
                <form novalidate @submit.prevent="savePassword">
                    <CardContent>
                        <FieldGroup>
                            <Field
                                :data-invalid="
                                    !!passwordForm.errors.current_password ||
                                    undefined
                                "
                            >
                                <FieldLabel for="current_password">
                                    {{ t('settings.currentPassword') }}
                                </FieldLabel>
                                <Input
                                    id="current_password"
                                    v-model="passwordForm.current_password"
                                    type="password"
                                    autocomplete="current-password"
                                    class="min-h-11"
                                    :aria-invalid="
                                        !!passwordForm.errors
                                            .current_password || undefined
                                    "
                                />
                                <FieldError
                                    v-if="passwordForm.errors.current_password"
                                >
                                    {{ passwordForm.errors.current_password }}
                                </FieldError>
                            </Field>

                            <Field
                                :data-invalid="
                                    !!passwordForm.errors.password || undefined
                                "
                            >
                                <FieldLabel for="password">
                                    {{ t('settings.newPassword') }}
                                </FieldLabel>
                                <Input
                                    id="password"
                                    v-model="passwordForm.password"
                                    type="password"
                                    autocomplete="new-password"
                                    class="min-h-11"
                                    :aria-invalid="
                                        !!passwordForm.errors.password ||
                                        undefined
                                    "
                                />
                                <FieldError v-if="passwordForm.errors.password">
                                    {{ passwordForm.errors.password }}
                                </FieldError>
                            </Field>

                            <Field
                                :data-invalid="
                                    !!passwordForm.errors
                                        .password_confirmation || undefined
                                "
                            >
                                <FieldLabel for="password_confirmation">
                                    {{ t('auth.passwordConfirmation') }}
                                </FieldLabel>
                                <Input
                                    id="password_confirmation"
                                    v-model="passwordForm.password_confirmation"
                                    type="password"
                                    autocomplete="new-password"
                                    class="min-h-11"
                                    :aria-invalid="
                                        !!passwordForm.errors
                                            .password_confirmation || undefined
                                    "
                                />
                                <FieldError
                                    v-if="
                                        passwordForm.errors
                                            .password_confirmation
                                    "
                                >
                                    {{
                                        passwordForm.errors
                                            .password_confirmation
                                    }}
                                </FieldError>
                            </Field>
                        </FieldGroup>
                    </CardContent>
                    <CardFooter class="pt-6">
                        <Button
                            type="submit"
                            class="min-h-11 px-6"
                            :disabled="passwordForm.processing"
                        >
                            <Spinner v-if="passwordForm.processing" />
                            <span>
                                {{
                                    passwordForm.processing
                                        ? t('settings.passwordSaving')
                                        : t('settings.passwordSave')
                                }}
                            </span>
                        </Button>
                    </CardFooter>
                </form>
            </Card>

            <!-- Offline & Storage -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('settings.offlineTitle') }}</CardTitle>
                    <CardDescription>
                        {{ t('settings.offlineDescription') }}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Alert>
                        <AlertDescription>
                            {{ t('settings.offlineNotice') }}
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>

            <!-- About -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <div class="flex items-center justify-between gap-3">
                        <CardTitle>{{ t('settings.aboutTitle') }}</CardTitle>
                        <Badge variant="secondary">
                            {{ t('app.versionLabel') }} v{{ appVersion }}
                        </Badge>
                    </div>
                    <CardDescription>
                        {{ t('settings.aboutDescription') }}
                    </CardDescription>
                </CardHeader>
            </Card>

            <!-- Session / Sign out confirmation -->
            <Card class="border-0 bg-card shadow-xs">
                <CardHeader>
                    <CardTitle>{{ t('settings.sessionTitle') }}</CardTitle>
                    <CardDescription>
                        {{ t('settings.sessionDescription') }}
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <AlertDialog>
                        <AlertDialogTrigger as-child>
                            <Button variant="destructive" class="min-h-11 px-5">
                                <LogOut aria-hidden="true" />
                                <span>{{ t('nav.signOut') }}</span>
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    {{ t('settings.signOutConfirmTitle') }}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    {{
                                        t('settings.signOutConfirmDescription')
                                    }}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>
                                    {{ t('settings.cancel') }}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    @click="signOut"
                                >
                                    {{ t('nav.signOut') }}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardFooter>
            </Card>
        </div>
    </AppLayout>
</template>
