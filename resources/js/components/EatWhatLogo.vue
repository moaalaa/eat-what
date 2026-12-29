<script setup lang="ts">
withDefaults(
    defineProps<{
        size?: 'sm' | 'md' | 'lg';
        showWordmark?: boolean;
    }>(),
    {
        size: 'md',
        showWordmark: true,
    },
);
</script>

<template>
    <span class="inline-flex items-center gap-2.5">
        <svg
            :class="[
                size === 'sm' && 'size-7',
                size === 'md' && 'size-8',
                size === 'lg' && 'size-10',
                'shrink-0',
            ]"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <rect width="36" height="36" rx="10" fill="var(--brand-green)" />
            <path
                d="M18.6 15.5C18.6 10.6 22.1 7.6 26.8 7.5C26.7 12.1 23.6 15.5 18.6 15.5Z"
                fill="var(--brand-orange)"
            />
            <path
                d="M7.5 18H28.5C28.5 23.5228 24.0228 28 18.5 28H17.5C11.9772 28 7.5 23.5228 7.5 18Z"
                fill="#FAFAF5"
            />
            <path
                d="M11 21.5C12.4 23.6 14.8 24.8 18 24.8"
                stroke="var(--brand-green)"
                stroke-width="1.8"
                stroke-linecap="round"
            />
        </svg>
        <span
            v-if="showWordmark"
            class="text-lg font-semibold tracking-tight text-foreground"
        >
            EatWhat
        </span>
    </span>
</template>
