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
import passwordRoutes from '@/wayfinder/routes/password';

const { t } = useI18n();

const form = useForm({
    email: '',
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
    form.post(passwordRoutes.email.url(), {
        onError: focusFirstInvalid,
    });
}
</script>

<template>
    <AuthLayout>
        <Head :title="t('auth.forgotTitle')" />

        <Card class="border-0 bg-card shadow-sm">
            <CardHeader class="gap-1.5">
                <CardTitle class="text-xl">{{
                    t('auth.forgotTitle')
                }}</CardTitle>
                <CardDescription>
                    {{ t('auth.forgotDescription') }}
                </CardDescription>
            </CardHeader>

            <form novalidate @submit.prevent="submit">
                <CardContent>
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
                                    ? t('auth.forgotPending')
                                    : t('auth.forgotSubmit')
                            }}
                        </span>
                    </Button>

                    <Link
                        :href="login.url()"
                        class="text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                        {{ t('auth.backToLogin') }}
                    </Link>
                </CardFooter>
            </form>
        </Card>
    </AuthLayout>
</template>
