# Quality Gates

Every mandatory gate must pass before you may report generation as complete. Passing structural validation is not content verification. Reference solutions must actually run, and extension generation must prove that it did not damage the core.

## 1. Validation commands

### Read-only structural validation

```bash
node <skill-dir>/scripts/check-content.mjs <domain-dir> --no-extension
node <skill-dir>/scripts/check-content.mjs <domain-dir> --require-extension
```

- Use `--no-extension` for the core phase (`core20`, and the core phase of `full100`): validate core content and confirm that no extension packs exist.
- Use `--require-extension` after extension generation (`extend80`, and the extension phase of `full100`): validate that extension content exists, covers the 3 delayed concepts, and that core content is still valid.
- With no mode flag the script validates whatever content currently exists. Unknown flags or both mode flags together must fail with an error.
- The validator also requires at least one guide chapter's `theory.md` to contain both literal tier labels `20%` and `80%`.
- The script is read-only. It does not run language tests.

### Content verification

```bash
node <skill-dir>/scripts/verify-content.mjs <domain-dir>
```

The verification runner delegates to the adapter declared by each exercise. It must:

- Build temporary projects from the exercise `starter/`, `grader/`, and `solution/` directories as defined by the adapter.
- Run trusted tests against the reference solution and require the solution to pass.
- Run trusted tests against the starter and require the starter to fail.
- Use temporary directories and remove them after the run.
- Not write learner progress or create runtime data.

The structural validator and the verification runner must both pass. If the required adapter or local toolchain is missing, stop and report it; do not substitute a fake check.

## 2. Mandatory gates

### G1: Prompt contract

- 3-5 core concepts and exactly 3 delayed concepts.
- `whyImportant`, `scenarios`, `coverageRationale`, and `analogy` are present and concrete.
- `whyDelayable` and `impactIfSkipped` are concrete and not empty phrases such as "will learn later".
- One `weeklyMvp` with `estimatedDays` from 1 to 7.
- One primary `mentalModel` with all four fields.
- Human review: the analogies are everyday-life analogies; the reasons and impacts really answer their questions; the MVP is supported by all core concepts.

### G2: Scenario coverage and scope

- Core knowledge has an explicit list of scenarios covering about 80% of usage and a rationale.
- Important but "inevitably encountered" items are recorded in `excludedNaturalItems` and are not mixed into the core list.
- Visible tier map: at least one guide chapter's `theory.md` contains both literal labels `20%` and `80%`; each core chapter and extension pack identifies its tier.
- Extension phase: all 3 delayed concepts are covered by extension packs, and every topic in the remaining knowledge map has an owning chapter and extension pack. Do not cover only the delayed list.
- Human review: no low-value padding to inflate the 80%; content still centers on the domain.

### G3: Verifiability

- Every concept chapter has at least one exercise; every `mvp` chapter has at least one exercise; the MVP covers all core concepts.
- Every exercise has `starter/`, `grader/`, `solution/`, `meta.json`, and a README. Public tests can run in the IDE practice workspace.
- The verification runner actually runs and reports:
  - All reference solutions pass trusted tests.
  - Every starter fails trusted tests as expected.
  - At least one trusted test actually ran; a run with zero executed tests is not a pass.
  - Tests run offline, deterministically, with a timeout.
- No empty tests, always-true tests, or compile-only fake verification.

### G4: Extension isolation and scope

- After extension generation, these core files are byte-identical to before: `prompt.txt`, `domain.json`, `methodology.json`, all core `chapter.json` and `theory.md` files, and all core exercise `meta.json`, `README.md`, `starter/`, `grader/`, and `solution/` files.
- Core exercise ids are unchanged; extension exercise ids are unique.
- Allowed additions are limited to new extension pack directories, new extension exercises, new extension practice workspaces, and additive manifest entries required by the adapter. Core content must not be rewritten.
- Human review: extension content truly includes at least one extension pack for each of the 3 delayed concepts.
- The Skill must not create or modify dashboards, CLI runtimes, progress stores, or other learner-facing runtime services.

### G5: Self-containment and portability

- Directories, ids, fields, and files follow `references/lab-schema.md` and the adapter documentation.
- The domain pack can be validated with the Skill's own scripts; no external dashboard, CLI runtime, or progress store is required.
- The adapter exists under `adapters/<adapter-id>/` and exercise structure matches its README.
- `practice/` exists, opens in VSCode or another IDE, and passes public tests.
- No other domain or empty unrelated directory was touched.

### G6: Content style

- Generated course content uses the language requested by the user, or the existing lab's declared language when the user has not specified one. The Skill's own English documentation does not force English lessons.
- No cross-language comparisons by default; add them only when the user explicitly asks.
- Content is self-contained with no placeholders, TODOs, empty sections, or unreplaced template fields.
- The two 80% meanings remain distinct: "covers about 80% of scenarios" is coverage; "80% Extension" is the remaining knowledge tier. Never label extension content as "80% core".
- Extension content is identified by `stage: "extension"` and lives under the extension directory structure.

### G7: Prose quality and accuracy

This is an editorial review against `references/writing-style.md`, not an automated check.

- No hype adjectives, filler phrases, rhetorical questions, exclamation marks, emojis, or decorative metaphors.
- No unsupported absolute claims. Add scope and conditions where needed.
- Required analogies are labeled, short, and followed by the precise mechanism.
- Technical claims and examples match the toolchain/version and the tests that actually ran.
- Tier labels are present and agree with `stage`.
- The review pass was completed and is recorded in the final report.

## 3. Delivery checklist

Confirm in order before delivery:

- [ ] The mode was explicitly supplied by the user or confirmed through a single-select question before generation; it was not inferred from a target file.
- [ ] The mode matches existing state, and no existing core was overwritten.
- [ ] All four prompt outputs exist, with counts 3-5 / exactly 3 / one week / one primary mental model.
- [ ] The guide visibly labels "20% Core" and "80% Extension"; each theory section and pack matches its stage.
- [ ] `scripts/check-content.mjs` passes with the correct mode flag.
- [ ] `scripts/verify-content.mjs` passes and reference solutions and starter checks were really run.
- [ ] Extension phase: the core file snapshot is unchanged.
- [ ] Theory and explanatory prose pass the writing-style review (objective, accurate, no hype, filler, or unsupported absolutes).
- [ ] No other domain, dashboard, CLI runtime, progress store, or unrelated runtime file was created or modified.
- [ ] The final report lists actual validation results and remaining gaps.

If any gate fails, do not enter the next phase and do not report the result as complete. If only part can be completed, report the failure reason and unfinished parts explicitly.
