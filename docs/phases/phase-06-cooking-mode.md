# Phase 06 — Cooking Mode

**Goal:** Provide a focused, kitchen-friendly experience for following a recipe while cooking.

## Scope

- [ ] Add a dedicated cooking view with minimal distractions.
- [ ] Display one instruction step at a time, with clear previous/next controls.
- [ ] Scale ingredient quantities to the selected serving count.
- [ ] Keep the saved recipe unchanged when servings are adjusted.
- [ ] Support multiple timers with labels and durations.
- [ ] Keep timers running across route changes and screen navigation while the app remains open.
- [ ] Provide clear timer completion feedback.
- [ ] Make controls usable on small screens and with touch.
- [ ] Add tests for serving calculations, step navigation, and timer behavior.

## Offline behavior

- [ ] Cache the recipe and its ingredient data before cooking.
- [ ] Allow the complete cooking flow to work without a network connection once cached.
- [ ] Keep timers client-side; they must not depend on server requests.
- [ ] Explain when a recipe is not available offline and provide a way to save it for offline use.

## Acceptance criteria

- [ ] A cached recipe can be cooked from start to finish offline.
- [ ] Serving scaling is accurate and does not alter the original recipe.
- [ ] Multiple timers can run independently.
- [ ] Timer behavior is tested across navigation and app background/resume scenarios where supported.
