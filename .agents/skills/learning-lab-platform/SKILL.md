---
name: learning-lab-platform
description: "Use when the user wants to initialize, load, update, or health-check a repository-root Learning Lab platform that hosts one or more domain learning packs under `domains/`, serves a local dashboard, verifies learner practice, and tracks progress. Triggers include requests to create or initialize the Learning Lab platform, load a new learning lab, update the platform, or run a platform doctor. Do not use this Skill to generate or edit domain learning content."
---

# Learning Lab Platform

Initialize and maintain a local Learning Lab platform installed at the repository root. The platform discovers domain packs under `domains/`, serves a local dashboard, verifies learner practice with trusted tests, and persists progress. This Skill installs and updates platform code; domain packs are separate and are read directly.

## Read before acting

Read the relevant files before acting. Do not rely on this file alone:

1. `references/platform-spec.md` - platform layout, runtime commands, discovery, and progress model.
2. `references/operations.md` - init, load, update, and doctor behavior, preconditions, backups, and conflict rules.
3. `references/verification.md` - learner verification, trusted tests, adapters, and progress updates.
4. `references/ui-design.md` - dashboard information architecture, components, visual rules, and accessibility.

## Modes and mode confirmation

- `init`: install a new platform into a repository root.
- `load`: validate and refresh existing domain packs under `domains/` without changing their content.
- `update`: replace platform code with this Skill's versioned template while preserving data and domain packs.
- `doctor`: check the installed platform, progress state, domains, adapters, and required local tools.

When the user has not explicitly chosen one of these operations, use a single-select question UI. In DSH, call `ask_user_question` with `multi_select: false` and only feasible options. If no such UI exists, present one numbered single-choice list and wait for the reply. Never infer the operation or choose on the user's behalf. If the user cancels, stop.

Feasible options:

- No platform installed: `init`, `doctor`.
- Platform installed: `load`, `update`, `doctor`.
- If the user explicitly asks for `init` when a platform exists, refuse and recommend `update`.
- If the user explicitly asks for more than one operation, perform them in order (for example, `init` then `load`), as long as each operation's preconditions hold.
- Do not map the content generator's `core20` / `extend80` / `full100` modes onto this Skill. Those modes are out of scope.

## Hard rules

- Use this Skill's bundled platform template as the source for `init` and `update`. Do not design a different platform layout during those operations.
- Never generate, rewrite, or delete content in domain learning packs. The only paths this Skill may write outside `platform/` are script entries in the root `package.json`, platform data under `data/`, and update backups.
- Do not initialize over an existing `platform/` directory. If the platform exists, refuse `init` and recommend `update`.
- Before `update`, back up the existing platform files and root `package.json`. Preserve `data/` and every domain directory under `domains/`.
- Do not invoke the `learning-lab-generator` Skill at runtime. The platform reads domain packs directly using their field conventions.
- Do not create per-domain dashboards, a browser code editor, authentication, or account features. The learning workflow remains: edit in the IDE, read theory and progress in the dashboard, and verify through the platform.
- Official learner verification must use trusted grader tests and learner source from `practice/` (legacy `practice/<exercise-id>/` or language-grouped `practice/<language>/<exercise-id>/`). Never trust the learner's build manifests, public tests, or other files in `practice/`.
- A failed verification must not change pass progress. Only a real pass may write a pass record.
- Keep extension content locked until every core exercise has passed. Do not show or verify extension exercises before that point.
- If the required adapter or local toolchain is missing, report the gap and stop. Never mark verification as passed.
- Use the template's docs-and-cockpit UI and design tokens. Restyling or redesigning the dashboard is a separate UI task, not part of platform initialization or updates.
- Use the Skill's management script for operations; do not hand-edit platform files during `init`, `load`, `update`, or `doctor`.

## Workflow

1. **Preflight** - identify the repository root, check whether a platform exists, and resolve the operation (using a single-select question if it is not explicit). Read the relevant references.
2. **Execute** - run this Skill's management script with the confirmed operation:
   ```bash
   node <skill-dir>/scripts/manage.mjs <init|load|update|doctor> --root <repo-root>
   ```
   Use the repository root as `--root` when it differs from the current working directory.
3. **Verify** - inspect the script's actual result. For `init`, run the installed platform doctor, run `load` when domains exist, and report the next launch/verify commands. For `load`, report every loaded domain and every validation error. For `update`, run doctor, report the backup location and preserved data. For `doctor`, report failures and warnings.
4. **Report** - report the operation, target root, files created/updated, domains loaded, checks performed, and anything the user must resolve next. Do not claim success when the script or doctor exits with an error.

## Scope boundaries

- The platform Skill owns platform installation, platform updates, domain-pack loading/validation, runtime health checks, and learner-progress storage.
- Domain content is produced elsewhere and consumed read-only. This Skill never authors chapters, exercises, starter code, graders, or solutions.
- A learner-facing dashboard is part of the platform template. Its current visual design is fixed; use a separate UI change when the user wants a redesign or new theme.
- The platform stores progress in `data/progress.json` and updates it only after a successful official verification.
