# Generation Scheme

This is the general generation workflow for `learning-lab-generator`, usable for any domain. Rust is only the first acceptance case. Domain-pack fields are defined in `lab-schema.md`; prompt requirements are in `prompt-contract.md`; input, target precedence, and mode confirmation are in `input-and-preflight.md`; toolchain adapters are in `toolchain-adapters.md`.

## 1. Inputs and outputs

Before starting, identify:

- The target repository or workspace and the target domain id and directory.
- Any learning-target document referenced by the user (for example, `learning-target.md`); it supplies scope and phase context.
- The mode: `core20`, `extend80`, or `full100`. It must come from the current user request or a single-select confirmation; never infer it from a target file.
- The prompt source: `<domain>/prompt.txt`, or `prompt-template/learning-prompt.txt` combined with domain information.
- Optional: toolchain adapter, content language, learner background, and weekly time budget. Use background only to calibrate difficulty, never as a reason for cross-language comparisons.

Do not begin generation until the mode is explicitly selected. See `input-and-preflight.md` for mode options, single-select behavior, learning-target precedence, and conflict handling.

Output is **one portable domain pack**. The Skill does not create or require a root runtime, dashboard, CLI, or progress store, and it does not modify other domains. Typical output:

```text
<domain>/
├─ prompt.txt
├─ domain.json
├─ methodology.json
├─ chapters/
│  ├─ 00-guide/{chapter.json,theory.md}
│  ├─ 01-<slug>/{chapter.json,theory.md,exercises/[<language>/]<id>/...}
│  ├─ ...
│  ├─ 06-weekly-mvp/{chapter.json,theory.md,exercises/[<language>/]<id>/...}
│  └─ 07-review/{chapter.json,theory.md}       # optional
└─ practice/                                   # adapter-defined IDE workspace, normally practice/<language>/<id>/
```

Every exercise directory contains:

```text
[<language>/]<exercise-id>/
├─ meta.json
├─ README.md
├─ starter/       # initial learner files
├─ grader/        # trusted tests
└─ solution/      # reference solution
```

An extension adds only:

```text
<domain>/chapters/<chapter>/extensions/<pack-id>/
├─ pack.json
├─ theory.md
└─ exercises/[<language>/]<exercise-id>/...
```

## 2. Modes

| Mode | Preconditions | What it generates | What it must not do |
|---|---|---|---|
| `core20` | No core exists for the target domain; required adapter is available | Core 20%: guide, concept chapters, exercises, one-week MVP, mental model, and delayed list | Do not generate full 80% extension lessons or exercises; do not overwrite existing core |
| `extend80` | Valid core content exists and passes both validation scripts; required adapter is available | Extension packs under existing chapters covering the 3 delayed concepts and the remaining knowledge map | Do not modify core content, core IDs, core tests, or core starter code; do not create new top-level chapters |
| `full100` | No core exists for the target domain; required adapter is available | Core first and extension second, with validation between phases | Do not skip core validation; do not skip phase isolation |

Conflict handling:

- `core20` with existing core: refuse to overwrite and recommend `extend80`.
- `full100` with existing core: skip core generation and add only the extension. If extension is already complete, report no additions and stop.
- `extend80` with existing extension: stop and report. Do not silently overwrite unless the user explicitly requests regeneration and confirms a backup plan.
- A user-created empty directory may be targeted as a new domain. Do not process other empty directories.

## 3. `core20` phase

1. Read this Skill's schema, prompt contract, writing style, and the selected adapter documentation; confirm the adapter's directory and local toolchain.
2. Build a scenario inventory and knowledge map first (they may live in a working file), using any supplied learning-target document as scope context. Then use `prompt-contract.md` to select:
   - 3-5 core concepts;
   - exactly 3 delayed concepts;
   - natural-practice items that are excluded from the core;
   - the concept-to-chapter mapping. One core concept may be split across multiple chapters.
3. Write `methodology.json` and verify:
   - 3-5 core concepts and exactly 3 delayed concepts;
   - each core concept has a reason, scenarios, coverage rationale, and analogy;
   - one `weeklyMvp` with `estimatedDays` from 1 to 7;
   - one primary mental model.
4. Generate the guide chapter:
   - learning method and course map;
   - a learner-visible tier map: "20% Core" (the 3-5 concepts and how they cover about 80% of scenarios), "80% Extension" (the 3 delayed concepts and the remaining topics to be added later), and "Practice Basics" (excluded natural items); keep the two 80% meanings distinct;
   - readable versions of the 3-5 core concepts, 3 delayed concepts, and the mental model;
   - learner-visible environment and verification entry points.
5. Generate core concept chapters. Each chapter has:
   - `theory.md`: concept, why it matters, everyday analogy, minimal example, common mistakes; start with the `20% Core` tier label and follow `references/writing-style.md`;
   - at least one exercise with `starter/`, `grader/`, `solution/`, `meta.json`, and `README.md`, using the selected adapter layout.
6. Generate the weekly MVP chapter and its metadata with `kind: "mvp"`. The MVP exercises must collectively cover all core concepts and be completable within 7 days. Use the same exercise directory conventions, including starter code, trusted tests, and a reference solution.
7. Generate `practice/`, public tests, and IDE tasks with the selected adapter so learners can run public tests in their IDE. Initial practice code must match the exercise starter code.
8. Run content validation:
   - `node <skill-dir>/scripts/check-content.mjs <domain-dir> --no-extension`
   - `node <skill-dir>/scripts/verify-content.mjs <domain-dir>`
   Both scripts must run and pass. The verification runner checks the reference solution against trusted tests and checks that the starter fails as expected.
9. Report results. The Skill does not write learner progress or create runtime data.

Acceptance points:

- No extension packs exist in the core phase.
- Every concept chapter has theory, starter code, exercises, trusted tests, and a reference solution.
- At least one guide chapter's theory visibly labels both `20% Core` and `80% Extension` (the literal percentages must appear).
- Learner-readable versions of the four prompt outputs appear in the guide and core chapters.
- Reference solutions pass and starter code fails; the validation script actually runs both checks.
- The generated pack is self-contained and does not require an external dashboard, CLI, or progress store.

## 4. `extend80` phase

Before starting:

- Confirm core content exists and passes `check-content.mjs <domain-dir> --no-extension` and `verify-content.mjs <domain-dir>`.
- Confirm the target domain has no extension content, or that the user explicitly requested another pack and agreed not to overwrite existing extension content.
- Read the 3 delayed concepts from `methodology.json`, the core chapters, and the adapter documentation.
- Snapshot protected core files; retain the snapshot until the end for comparison.

Scope:

- The remaining 80% is the set of topics in the knowledge map not covered by core concepts or natural-practice items. It is not a word-count ratio.
- It must include the 3 delayed concepts; create at least one extension pack covering each.
- Cover advanced, ecosystem, engineering, edge-case, debugging/testing, and production-use topics left in the map. Do not pad with low-value content.
- Put all extension content under the most relevant existing chapter at `extensions/<pack-id>/`; do not create new top-level chapters. If no existing chapter fits, stop and report rather than changing the structure.

Every extension pack:

- `pack.json`: id, title, stage, chapterId, delayedConceptIds, topics, estimated time;
- `theory.md`: starts with the `80% Extension` tier label and follows `references/writing-style.md`; explains why to learn it after the core, how it connects to the core, and a minimal example;
- at least one exercise with `starter/`, `grader/`, `solution/`, `meta.json`, and `README.md`;
- extension exercises have `stage: "extension"`.

After generation:

- Verify protected core files are identical to the pre-generation snapshot.
- Run `node <skill-dir>/scripts/check-content.mjs <domain-dir> --require-extension`.
- Run `node <skill-dir>/scripts/verify-content.mjs <domain-dir>`.
- Report added paths; do not overwrite existing extension packs.

Extension content may be generated ahead of time. How a consumer displays or unlocks it is outside this Skill. The Skill does not write learner progress.

## 5. `full100` phase

1. Generate and validate all core content using the `core20` process.
2. Only after core validation passes, generate and validate extension content using the `extend80` process.
3. Stop at any failed phase; never report a partial result as complete.
4. Report core and extension validation results separately.

## 6. Toolchain adapters and scope

- The Skill owns the default schema in `references/lab-schema.md`. Domain content must follow that schema.
- Before generating `starter/`, `grader/`, `solution/`, and `practice/`, read `adapters/<adapter-id>/README.md` from this Skill. The adapter defines source paths, public test format, trusted test format, sandbox rules, and commands.
- If the required adapter is missing, stop and report; do not invent "verifiable" exercises.
- Do not create or modify dashboards, CLI runtimes, progress stores, or other runtime code. Do not modify other domains. A user-created empty domain directory may be targeted; other empty directories stay untouched.
- Generated course content language: use the language requested by the user, or the existing lab's declared language when no language is specified. This Skill's English documentation does not imply that course content must be English.

## 7. Final report format

Include at least:

- Mode and target domain.
- Files added or modified (for extension mode, list only the extension additions).
- Chapter list, core concepts, delayed concepts, and MVP name.
- Where learners can see the `20% Core` / `80% Extension` map and tier labels.
- How the four prompt requirements were satisfied.
- Validation commands and their actual results.
- Remaining limitations or information the user still needs to provide.

Do not describe content self-testing as learner verification. The Skill does not produce learner progress.
