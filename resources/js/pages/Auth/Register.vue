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
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { login } from '@/wayfinder/routes';
import registerRoutes from '@/wayfinder/routes/register';

const { t } = useI18n();

const form = useForm({
    name: '',
    email: '',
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

function submit(): void {
    form.post(registerRoutes.store.url(), {
        onError: focusFirstInvalid,
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
}
</script>

<template>
    <AuthLayout>
        <Head :title="t('auth.registerTitle')" />

        <Card class="border-0 bg-card shadow-sm">
            <CardHeader class="gap-1.5">
                <CardTitle class="text-xl">{{
                    t('auth.registerTitle')
                }}</CardTitle>
                <CardDescription>
                    {{ t('auth.registerDescription') }}
                </CardDescription>
            </CardHeader>

            <form novalidate @submit.prevent="submit">
                <CardContent class="flex flex-col gap-5">
                    <FieldGroup>
                        <Field :data-invalid="!!form.errors.name || undefined">
                            <FieldLabel for="name">{{
                                t('auth.name')
                            }}</FieldLabel>
                            <Input
                                id="name"
                                v-model="form.name"
                                type="text"
                                autocomplete="name"
                                required
                                v-focus
                                class="min-h-11"
                                :aria-invalid="!!form.errors.name || undefined"
                            />
                            <FieldError v-if="form.errors.name">
                                {{ form.errors.name }}
                            </FieldError>
                        </Field>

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
                            <FieldLabel for="password">
                                {{ t('auth.password') }}
                            </FieldLabel>
                            <Input
                                id="password"
                                v-model="form.password"
                                type="password"
                                autocomplete="new-password"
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

                        <Field
                            :data-invalid="
                                !!form.errors.password_confirmation || undefined
                            "
                        >
                            <FieldLabel for="password_confirmation">
                                {{ t('auth.passwordConfirmation') }}
                            </FieldLabel>
                            <Input
                                id="password_confirmation"
                                v-model="form.password_confirmation"
                                type="password"
                                autocomplete="new-password"
                                required
                                class="min-h-11"
                                :aria-invalid="
                                    !!form.errors.password_confirmation ||
                                    undefined
                                "
                            />
                            <FieldError
                                v-if="form.errors.password_confirmation"
                            >
                                {{ form.errors.password_confirmation }}
                            </FieldError>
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
                                    ? t('auth.registerPending')
                                    : t('auth.registerSubmit')
                            }}
                        </span>
                    </Button>

                    <p class="text-center text-sm text-muted-foreground">
                        {{ t('auth.haveAccount') }}
                        <Link
                            :href="login.url()"
                            class="font-medium text-primary underline-offset-4 hover:underline"
                        >
                            {{ t('welcome.signIn') }}
                        </Link>
                    </p>
                </CardFooter>
            </form>
        </Card>
    </AuthLayout>
</template>
