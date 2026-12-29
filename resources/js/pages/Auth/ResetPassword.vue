<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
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
import passwordRoutes from '@/wayfinder/routes/password';

const props = defineProps<{
    token: string;
    email: string;
}>();

const { t } = useI18n();

const form = useForm({
    token: props.token,
    email: props.email,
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
    form.post(passwordRoutes.store.url(), {
        onError: focusFirstInvalid,
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
}
</script>

<template>
    <AuthLayout>
        <Head :title="t('auth.resetTitle')" />

        <Card class="border-0 bg-card shadow-sm">
            <CardHeader class="gap-1.5">
                <CardTitle class="text-xl">{{
                    t('auth.resetTitle')
                }}</CardTitle>
                <CardDescription>
                    {{ t('auth.resetDescription') }}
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
                                v-focus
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

                <CardFooter class="pt-6">
                    <Button
                        type="submit"
                        class="min-h-12 w-full"
                        :disabled="form.processing"
                    >
                        <Spinner v-if="form.processing" />
                        <span>
                            {{
                                form.processing
                                    ? t('auth.resetPending')
                                    : t('auth.resetSubmit')
                            }}
                        </span>
                    </Button>
                </CardFooter>
            </form>
        </Card>
    </AuthLayout>
</template>
