# Dashboard UI Design

The platform uses a **technical documentation plus lightweight learning cockpit** style. Theory reading is the primary surface; progress and the next action are secondary. The page is not a code editor and does not try to be a full learning management system.

## 1. Principles

- Make long-form theory comfortable to read: restrained color, clear typography, generous line-height, and a readable measure.
- Show progress without distracting from content: compact progress bars and state labels, not charts or celebrations.
- Make the next action obvious: "continue learning" and exercise links are visible on the home page and in the progress rail.
- Keep the knowledge tiers explicit: **20% Core** and **80% Extension** must be visible on every relevant page.
- Avoid gamification in the first version: no XP, streaks, confetti, leaderboards, or reward animations.
- Keep the interface local and focused: no login, sync, search overlay, or browser code editor.

## 2. Information architecture

### Home `/`

- Brand header with Home, Progress, and links to all discovered domains.
- Short introduction and a list of domain cards.
- Each domain card shows:
  - title and one-sentence description;
  - 20% Core progress (passed/total plus a bar);
  - 80% Extension status: not generated, locked, or progress;
  - a primary "continue learning" action tied to the next exercise, plus a quieter guide link.
- An empty state explains that adding a valid domain directory under `domains/` makes it appear.

### Progress page `/progress`

- Global "Progress overview" page, linked from the header navigation.
- One section per domain with:
  - domain title linking to its guide;
  - 20% Core and 80% Extension progress;
  - the next learning action;
  - per-chapter exercise rows with pass state.
- Extension chapters are listed only when the tier is unlocked. A locked tier shows a message without exposing extension exercise names.
- Failed or unverified exercises are not shown as passed.

### Chapter page `/domain/<id>/chapter/<chapterId>`

Three-column docs layout:

- **Left rail:** chapter navigation grouped by 20% Core and 80% Extension; the active chapter is highlighted. Extension packs are shown as locked or not generated when appropriate.
- **Center:** chapter title, tier badge, estimated time, Markdown theory, and an exercise list with pass state.
- **Right rail:** compact domain progress, next action, and a note that exercises are done in the IDE.

The guide chapter is the default entry for a domain. Chapter theory includes tables, code blocks, lists, quotes, and links.

### Extension pack page `/domain/<id>/pack/<packId>`

- Same docs layout with an **80% Extension** badge.
- Available only after all core exercises pass. Locked extension content is not rendered as a normal page.
- Shows extension theory and its exercise list.

### Exercise page `/domain/<id>/exercise/<exerciseId>`

- Chapter sidebar for orientation, exercise README/theory in the center.
- Verification panel in the right rail:
  - exercise tier and pass state;
  - local practice path hint;
  - a verify button and a text output area.
- No code editor, terminal emulator, or file tree.

### Verify API states

- Button transitions: idle -> verifying (disabled) -> passed/failed.
- Failure shows compiler/test output without changing progress.
- Success shows a short confirmation, then the page refreshes to show updated progress.
- The output area uses `aria-live="polite"`.

## 3. Visual system

- Default light theme with a warm neutral canvas and white surfaces.
- One calm accent color (deep teal), one blue tone for **20% Core**, one amber tone for **80% Extension**, one green for pass state, and one red for failures.
- UI text: system sans-serif stack with broad CJK fallbacks so multilingual domain content renders well. Code and commands: monospace stack.
- Reading text around 16-17px with roughly 1.75 line-height. Content column should stay around 760-860px wide on desktop.
- Cards have subtle borders and shadows. Avoid glassmorphism, neon gradients, oversized hero sections, and dense card walls.
- Code blocks use a dark neutral background with horizontal scrolling; tables scroll horizontally on narrow screens.
- Use small transitions on links/buttons only. Do not animate page content.

## 4. Components

- **Header:** brand, home/progress links, domain navigation, active state.
- **Tier badges:** "20% Core" and "80% Extension".
- **Progress row:** label, count, bar, and state.
- **Domain card:** description, tier progress, next action.
- **Chapter navigation:** grouped chapter links with counts and locked state.
- **Exercise row:** title, stage, estimated time, pass/fail/no-record state, link.
- **Verify panel:** button, output pre, progress note.
- **Markdown surface:** headings, paragraphs, lists, blockquotes, tables, code blocks, links.
- **Empty/error states:** clear message and one recovery link.

## 5. Responsive behavior

- Desktop: docs layout with chapter navigation, content, progress rail.
- Medium: chapter navigation plus content, progress rail below.
- Small: single column, chapter navigation after content, progress rail last.
- Header navigation may wrap; avoid horizontal page overflow.

## 6. Accessibility

- Use semantic landmarks and heading hierarchy.
- Visible `:focus-visible` outlines on links, buttons, and interactive controls.
- Sufficient text contrast; do not rely on color alone for pass/locked states.
- Verify buttons have accessible names and disabled state.
- Long program output scrolls inside its own container.

## 7. Language and copy

- The shipped template uses English UI copy. Domain content keeps its own language and is displayed as authored. Field names such as `20% Core`, `80% Extension`, and exercise ids stay in their canonical form.
- UI copy is presentation. Localization or restyling is a separate UI task and must not change the domain pack or progress schema.

## 8. Guardrails

- Do not show extension exercises before core completion.
- Do not present a verification result as passed before trusted tests actually run.
- Do not add a browser code editor.
- Do not replace the dashboard style during platform init/update. The UI is part of the versioned platform template.
