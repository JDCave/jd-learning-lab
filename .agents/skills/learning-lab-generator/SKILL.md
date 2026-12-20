---
name: learning-lab-generator
description: "Use when the user wants to create or extend a chapter-based learning lab for a domain - generate only the 20% core, add the remaining 80% to an existing lab, or generate the full 100% in one pass - with theory, IDE practice, trusted tests, and self-contained content verification. Triggers include requests to generate a learning lab, build only the 20% core, add the remaining 80%, or generate everything at once."
---

# Learning Lab Generator

Generate or extend **one portable domain pack**. This Skill is self-contained: it does not require an external dashboard, CLI runtime, or progress store, and it does not manage learner progress. It produces theory, chapter metadata, starter code, reference solutions, trusted tests, IDE practice files, and self-contained content verification.

## Read before acting

Read the relevant files before generating. Do not rely on this file alone:

1. `references/input-and-preflight.md` - accepted inputs, learning-target precedence, mode confirmation, and adapter checks.
2. `references/prompt-contract.md` - mandatory before generating any content.
3. `references/writing-style.md` - mandatory for all theory and explanatory prose.
4. `references/lab-schema.md` - domain-pack structure, IDs, stages, and required files.
5. `references/toolchain-adapters.md` - adapter contract and the adapters bundled with this Skill.
6. `references/generation-scheme.md` - full workflow and modes.
7. `references/quality-gates.md` - every gate must pass before delivery.
8. `references/extension-rules.md` - only when generating extension content.

## Modes and preflight

- `core20`: generate only the 20% core package; do not generate 80% extension content.
- `extend80`: append the remaining 80% to an existing domain lab.
- `full100`: generate core first and extension second in one invocation; internally these remain two separate generation and validation stages.

Resolve inputs and mode before generation:

- If the user references a learning-target document, read it as scope context. Input precedence, conflict handling, and target-file rules are in `references/input-and-preflight.md`.
- If the current user request does not clearly state a mode, ask with a single-select question UI. In DSH, call `ask_user_question` with `multi_select: false` and only feasible options. If no such UI exists, present one numbered single-choice list and wait for the reply. Never infer the mode from a target file or choose on the user's behalf. If the user cancels, stop.
- Feasible options are: no core -> `core20` / `full100`; core only -> `extend80` / `full100`; core and extension both present -> report complete and do not ask.
- Never overwrite existing core content. If `core20` finds existing core, refuse and recommend `extend80`.
- If `full100` finds existing core, skip core generation and add only the extension; never regenerate the core.
- Touch only the target domain. Leave other empty directories and other domains untouched. A user-created empty directory may be targeted as a new domain, but do not create other domains automatically.
- After the mode is resolved, confirm that the required toolchain adapter exists under this Skill's `adapters/` directory and that its local toolchain is available. If the adapter or required toolchain is missing, report the exact gap and stop. Never fabricate verification capability.

## Non-negotiable rules

- Follow the four-prompt method in `<domain>/prompt.txt` (or `prompt-template/learning-prompt.txt`) as specified in `references/prompt-contract.md`: 3-5 core concepts, exactly 3 delayed concepts, an everyday-life analogy for every core concept, one weekly MVP completable within 7 days, and one primary mental model.
- Treat a learning-target document as scope input, not as a waiver of the prompt hard constraints or verification. Resolve conflicts per `references/input-and-preflight.md`.
- Make the knowledge tiers visible. The 3-5 core concepts are the "20% Core" tier, chosen to cover about 80% of usage scenarios. The delayed concepts and all later advanced topics form the "80% Extension" tier. The guide must show this map with both labels, every core chapter and extension pack must identify its tier, and extension content must never be called "80% core". Keep "80% of scenarios" (coverage) distinct from "80% Extension" (remaining knowledge).
- The core stage writes `core` content only. The extension stage adds extension content only. When extending, do not modify `prompt.txt`, `domain.json`, `methodology.json`, core chapter theory, core starter code, core exercises, trusted tests, reference solutions, or core exercise IDs.
- Extension content must live under existing chapters (`extensions/`), must cover all 3 delayed concepts, and must cover the remaining knowledge map. In `schemaVersion: 1`, do not create new top-level extension chapters.
- Write generated course content in the language requested by the user. If the user has not stated one, match the existing lab's declared language; otherwise follow the language of the user's request. This Skill's own documentation is English and does not set the course content language. Do not add cross-language comparisons unless the user explicitly asks.
- Apply `references/writing-style.md` to all theory and README explanations and hints: objective, accurate, plain, and concise; no hype, filler, unsupported absolutes, or fabricated claims; label analogies and return to the precise explanation.
- This Skill is self-contained. Do not create or depend on an external dashboard, CLI runtime, progress store, or other runtime service, and do not read or write learner progress. Verification performed here is content self-testing only.
- Never fabricate test results. All validation must actually run through this Skill's scripts and adapters; fix failures and rerun.
- Do not add a browser code editor. Keep the boundaries: code in the IDE, theory in the domain pack, content self-tests through the adapter runner.
- Write complete content to disk. No TODOs, placeholders, or empty functions. Do not claim completion based on tests that were not validated against a reference solution.

## Workflow

1. **Preflight** - identify the target inputs and domain, resolve the mode (using a single-select question if it is not explicit), apply the learning-target precedence in `references/input-and-preflight.md`, confirm the required adapter and local toolchain, and inspect existing core and extension state for conflicts.
2. **Plan** - build a usage-scenario inventory and knowledge map (using any supplied learning-target document); choose core concepts, delayed concepts, and the chapter split according to `references/prompt-contract.md`.
3. **Core content** (`core20` / first phase of `full100`) - write `domain.json`, `methodology.json`, a guide chapter, core concept chapters, and the weekly MVP chapter. The guide must include a learner-visible "20% Core" / "80% Extension" map. All four prompt outputs must exist as structured fields in `methodology.json` and be readable in the theory content.
4. **Exercises** - generate theory (labeled `20% Core` and written per `references/writing-style.md`), starter code, exercises, trusted tests, reference solutions, READMEs, and hints chapter by chapter; generate `practice/` and public tests using the selected adapter. Every concept chapter has at least one exercise, and the MVP uses all core concepts.
5. **Extension content** (`extend80` / second phase of `full100`) - take a snapshot of protected core files first, then add `extensions/<pack>/` under existing chapters. Label each pack and its theory `80% Extension`. Cover the 3 delayed concepts in `methodology.json` and the remaining knowledge map; do not touch core files. Compare the snapshot afterward and confirm zero changes.
6. **Validate** - run this Skill's `scripts/check-content.mjs` with `--no-extension` after the core phase and `--require-extension` after extension, then run `scripts/verify-content.mjs` on the domain pack. Both must run and pass.
7. **Report** - report the mode, paths written or added, chapter and exercise list, validation results, and gaps. Do not describe content self-testing as learner verification.

For `full100`, the core phase must pass every gate before the extension phase starts. Never continue to extension after any failure.

## Scope boundaries

- This Skill produces a portable domain pack and its content-validation assets only. It does not create or modify dashboards, CLI runtimes, progress stores, or other learner-facing runtime services.
- A learner-facing runtime is an optional consumer of the generated domain pack. The generated files must not require any particular runtime and must be usable by an IDE directly through the practice workspace.
- Do not treat this Skill as a runtime AI generator: there is no runtime content generation. Extension content is generated by an agent invoking this Skill.
