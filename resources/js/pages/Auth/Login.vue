<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { register } from '@/wayfinder/routes';
import loginRoutes from '@/wayfinder/routes/login';
import passwordRoutes from '@/wayfinder/routes/password';

const { t } = useI18n();

const form = useForm({
    email: '',
    password: '',
    remember: false,
});

function focusFirstInvalid(errors: Record<string, string | undefined>): void {
    void nextTick(() => {
        const firstKey = Object.keys(errors)[0];
        if (firstKey) {
            document.getElementById(firstKey)?.focus();
        }
    });
}

function submit(): void {
    form.post(loginRoutes.store.url(), {
        onError: focusFirstInvalid,
        onFinish: () => form.reset('password'),
    });
}
</script>

<template>
    <AuthLayout>
        <Head :title="t('auth.loginTitle')" />

        <Card class="border-0 bg-card shadow-sm">
            <CardHeader class="gap-1.5">
                <CardTitle class="text-xl">{{
                    t('auth.loginTitle')
                }}</CardTitle>
                <CardDescription>{{
                    t('auth.loginDescription')
                }}</CardDescription>
            </CardHeader>

            <form novalidate @submit.prevent="submit">
                <CardContent class="flex flex-col gap-5">
                    <FieldGroup>
                        <Field :data-invalid="!!form.errors.email || undefined">
                            <FieldLabel for="email">{{
                                t('auth.email')
                            }}</FieldLabel>
                            <Input
                                id="email"
                                v-model="form.email"
                                type="email"
                                autocomplete="email"
                                required
                                v-focus
                                class="min-h-11"
                                :aria-invalid="!!form.errors.email || undefined"
                            />
                            <FieldError v-if="form.errors.email">
                                {{ form.errors.email }}
                            </FieldError>
                        </Field>

                        <Field
                            :data-invalid="!!form.errors.password || undefined"
                        >
                            <div
                                class="flex items-center justify-between gap-2"
                            >
                                <FieldLabel for="password">
                                    {{ t('auth.password') }}
                                </FieldLabel>
                                <Link
                                    :href="passwordRoutes.request.url()"
                                    class="text-sm font-medium text-primary underline-offset-4 hover:underline"
                                >
                                    {{ t('auth.forgotLink') }}
                                </Link>
                            </div>
                            <Input
                                id="password"
                                v-model="form.password"
                                type="password"
                                autocomplete="current-password"
                                required
                                class="min-h-11"
                                :aria-invalid="
                                    !!form.errors.password || undefined
                                "
                            />
                            <FieldError v-if="form.errors.password">
                                {{ form.errors.password }}
                            </FieldError>
                        </Field>

                        <Field orientation="horizontal">
                            <Checkbox id="remember" v-model="form.remember" />
                            <FieldLabel for="remember" class="font-normal">
                                {{ t('auth.rememberMe') }}
                            </FieldLabel>
                        </Field>
                    </FieldGroup>
                </CardContent>

                <CardFooter class="flex flex-col items-stretch gap-4 pt-6">
                    <Button
                        type="submit"
                        class="min-h-12 w-full"
                        :disabled="form.processing"
                    >
                        <Spinner v-if="form.processing" />
                        <span>
                            {{
                                form.processing
                                    ? t('auth.loginPending')
                                    : t('auth.loginSubmit')
                            }}
                        </span>
                    </Button>

                    <p class="text-center text-sm text-muted-foreground">
                        {{ t('auth.noAccount') }}
                        <Link
                            :href="register.url()"
                            class="font-medium text-primary underline-offset-4 hover:underline"
                        >
                            {{ t('welcome.createAccount') }}
                        </Link>
                    </p>
                </CardFooter>
            </form>
        </Card>
    </AuthLayout>
</template>
