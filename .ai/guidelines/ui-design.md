# AI UI Design Guidelines

Follow these rules for every UI you design. Never break a Core Rule.

These guidelines apply to all app screens and components. When a rule conflicts with platform accessibility, truthful feedback, or safe handling of destructive/remote operations, preserve accessibility, truth, and safety while keeping the intended visual quality.

---

## CATEGORY 1: COMPONENTS

### 1.1 How to Design a Button

**Core Rule:** Never use equal padding on all 4 sides. Text has hidden space above/below, but not on the sides.

- Padding: 12px top/bottom, 24px left/right. Horizontal = 2x vertical.
  - Example: `padding: 12px 24px;`
- Width: Never lock width. Use `width: auto`; let the label set the width.
- Height: padding + line-height + padding = 12 + 24 + 12 = 48px.
  - Minimum tap height: 44px Apple, 48px Android. Default: 48px.
- Smaller visual button: You may shrink to 32px visual, but keep 48px invisible tap area.
- Icon button: Reduce padding on icon side from 24px to 16px, keep 24px on other side.
  - Example, icon left: `padding: 12px 24px 12px 16px;`
- Bordered button: Subtract border from padding so total height stays equal.
  - Example, 2px border: padding becomes 10px vertical, 22px horizontal.
- Bordered and non-bordered buttons must both be 48px total.

---

## CATEGORY 2: LAYOUT & VISUAL SEPARATION

### 2.1 How to Design a Panel Without Excessive Borders

**Core Rule:** Separate with spacing and background first. Border is the last resort.

- Space, not lines: Sections separated by 24px gap, no line.
  - Bad: 8px gap + 1px divider.
- Background, not border: Group with lighter background, not an outline.
  - Example dark UI: page zinc-950, group zinc-900.
- One divider per level: Never double borders at the same edge. 1 line max, never x2.
- Divider opacity: 6% to 8% only.
  - Example: `rgba(255,255,255,0.08)`. Never 100%.
- Inset row dividers: Inset past the icon column to align with text.
  - Example: inset 56px.
- Tables: Horizontal lines only, remove all vertical lines. Align columns consistently.
- Borders mean state: Strong colored border ONLY for hover / focus / selected.
  - If everything has a border, state means nothing.
- Exception — Inputs: Inputs MUST keep a visible border, minimum 3:1 contrast.
  - Bad: 1.2:1 looks like plain text. Good: 3.2:1.

---

## CATEGORY 3: MOTION & INTERACTION

### 3.1 How to Design Premium App Motion

**Core Rule:** Premium = physical timing. Never linear, never instant jumps.

- Button press: Sink to 95% scale, spring back to 100% with overshoot, 800ms total.
- Pull to refresh: Resist. List moves only 35% of finger movement.
  - list = finger × 0.35.
- Rolling number: Roll digits like odometer, don't jump. Stagger 100ms apart, 800ms total.
  - Example: $486 → $529, show +$43 delta chip.
- Drag to reorder: Lift dragged item to 105% scale + shadow, others slide away in 200ms.
- Card expand: Ease-out, fast then slow, 350ms. Never linear.
- Success: Draw in 2 steps, circle first then tick, 470ms total. Never pop/fade whole icon.

### 3.2 How to Design Smooth Motion Like iPhone

**Core Rule:** Smoothness = 6 invisible physics details.

- Press feedback: Move on touch down at 0ms, not on release at 120ms.
- Springs, not timers: Spring physics, damping 0.8, overshoot 1.5%, then settle.
  - Bad: linear 300ms then dead stop.
- Momentum: Let it glide after finger lifts, up to 1000px.
  - Deceleration rate 0.998, slows 0.2% per ms.
- Rubber band: At list edge, stretch then snap back.
  - Example: 200px pull = 86px stretch, then back to 0px. Never a hard wall.
- Interruptible: Any animation can turn around mid-move, 0ms wait.
  - Bad: 180ms stuck finishing old animation.
- Continuous corners: Use squircle/continuous corners, curvature ramps in gently.
  - 0 jumps, never a plain circular border-radius snap.

### 3.3 High Craft Transitions AI Won't Do Unless You Ask

Core Rule: AI defaults to plain fade/swap. Explicitly ask for these 10 micro-interactions by name, or they will not happen. Build with lightweight CSS/JS, e.g. Tailwind + vanilla JS or Framer Motion.

1. Toggle Squash
- Toggle knob stretches/squashes while sliding on/off, then settles round
- Never slide a rigid circle

2. Hold to Confirm
- For destructive actions, e.g. "Hold to delete"
- Button fills red while held, drains back if released early
- Action fires only at 100% fill. Never a normal click + modal only

3. Magnetic Button
- Primary pill button, e.g. "Get started ->", leans/pulls toward the cursor when nearby
- Returns to place with a spring when cursor leaves

4. Tap Pill Glide
- Segmented control, e.g. Day / Week / Month / Year
- Selection pill glides behind the text to the tapped item, stretching slightly
- Never swap background color instantly

5. Skeleton Handoff
- Skeleton card shimmers, then resolves in place into the real card
- Same size/layout: image block, avatar, title, lines become real content
- Never skeleton -> blank -> content jump

6. Button to Progress
- Button morphs into its own progress bar
- Example: "Upload" -> thin bar 7% -> 61% -> 100% -> morphs back to "Open file"
- Never a separate spinner elsewhere

7. Origin Aware Menu
- Menu expands out of its trigger, e.g. "..." button
- transform-origin at the trigger corner, scales/fades from there
- Example items: Rename, Duplicate, Share link, Move to..., Delete
- Never fade in from center with no origin

8. Search Expand
- Search icon button expands into a full search field in place
- Example: magnifier circle -> pill input "Search products" with Cmd+K hint
- Icon stays anchored, field grows from it, auto-focus cursor

9. Velocity Tilt
- Slider value bubble tilts based on drag speed/direction
- Fast drag = more tilt, stop = bubble settles upright
- Example values: 20 -> 53 -> 86 -> 48

10. Liquid Heart
- Like heart fills like liquid rising inside the outline, with a wavy surface
- Then settles solid red with a highlight
- Never instant color swap outline -> filled

---

## CATEGORY 4: PERCEIVED PERFORMANCE

### 4.1 How to Design an App That Feels Fast

**Core Rule:** Show success, shape, or work first. Finish in background. Perceived speed > actual speed.

- Optimistic UI: Show result at 0ms before server replies.
  - Example: Like turns red, 1,204 → 1,205 at 0ms, server saves at 600ms. Revert quietly if it fails.
- Skeleton screen: Show grey boxes in exact layout shape first, never blank/spinner only.
  - Example: layout at 0.0s, content fills at 1.5s. Same wait, feels shorter.
- Blurry preview: Show tiny preview first, then sharpen. Never empty image box.
  - Example: 1 KB preview first, 240 KB full photo after.
- Cheating progress bar: Start slow, finish fast. Never linear.
  - Example: 19% at 2.0s, 59% at 3.2s, 100% at 4.0s. We remember how a wait ends.
- Early upload: Start work before user asks.
  - Example: Upload photo while user types caption. Tap Share = 0s wait, instantly posted.
- Labour illusion: Show work, not a spinner, during long waits.
  - Example: CHECKING 0 → 186 → 412 sites, then result. Seeing work makes wait feel worth it.

### 4.2 Truthful Feedback and Remote Operations

For SSH Manager specifically, perceived performance must never fake execution or success:

- Never show a remote command as completed before the SSH server confirms its result.
- Never optimistically change server, Git, process, or deployment state based on an assumed outcome.
- Do not invent progress percentages, counters, or activity. Show measured progress when available; otherwise use an honest indeterminate progress indicator and useful status text.
- Use optimistic UI only for reversible local interactions, such as changing a selection, expanding a panel, or reordering a local list.
- For long-running remote commands, show that the command is running, stream output when available, and clearly distinguish success, failure, timeout, and connection loss.
- Skeletons and placeholders may improve loading presentation, but must not imply that stale or unknown remote data is current.

---

## FINAL CHECKLIST FOR EVERY SCREEN

### Components

- [ ] Button padding 12px / 24px, width auto, height 48px.
- [ ] Icon-side padding 16px, border subtracted from padding.

### Layout

- [ ] Sections: 24px space, no lines.
- [ ] Groups: background shift, not outline.
- [ ] Dividers: 6–8% opacity, inset 56px, no double borders.
- [ ] Tables: horizontal only.
- [ ] Strong border only for state; inputs keep 3:1 border contrast.

### Motion

- [ ] Press: 95% scale, spring 800ms, feedback at 0ms.
- [ ] Springs damping 0.8, overshoot 1.5%, no linear motion.
- [ ] Momentum glide up to 1000px, rate 0.998, rubber band 200px → 86px.
- [ ] Interruptible at 0ms, continuous corners with no abrupt curvature jumps.
- [ ] Numbers roll with 100ms stagger, card expand ease-out 350ms, success draw 470ms.

### Performance

- [ ] Optimistic UI at 0ms only when safe and reversible.
- [ ] Skeleton first; preserve the intended final layout shape.
- [ ] Blurry preview 1 KB before 240 KB full image when applicable.
- [ ] Progress presentation must remain truthful; never fabricate completion or progress.
- [ ] Start safe background work early when it genuinely reduces user-perceived wait.
- [ ] Show real work/status during long waits, never fabricated counters.
