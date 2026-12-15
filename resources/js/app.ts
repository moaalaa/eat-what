import { createInertiaApp } from "@inertiajs/vue3";

import { createI18n } from "vue-i18n";

const i18n = createI18n({
    // ...
});

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    withApp: (app) => {
        app.use(i18n);

        app.directive("focus", {
            mounted: (el: HTMLElement, shouldFocus) => {
                if (shouldFocus.value !== false) {
                    el.focus();
                }
            },
        });
    },
    progress: {
        color: "#4B5563",
    },
});
