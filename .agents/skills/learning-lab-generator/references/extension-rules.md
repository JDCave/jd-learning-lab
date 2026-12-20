# Extension Rules (remaining 80%)

Extension mode (`extend80`) and the second phase of `full100` must follow these rules.

## 1. Preconditions

- The target domain has valid core content and passes `check-content.mjs <domain-dir> --no-extension` and `verify-content.mjs <domain-dir>`.
- `methodology.json` contains exactly 3 delayed concepts.
- The required toolchain adapter exists and its local toolchain is available.
- The target domain has no extension packs. If extension packs already exist, stop and report unless the user explicitly requests additions and confirms that existing extension content must not be overwritten.
- Touch only the target domain. Leave other domains and user-created empty directories untouched.

## 2. Definition of the "remaining 80%"

- It is not a word-count ratio. It means the topics in the domain knowledge map not covered by core concepts or natural-practice items, plus the 3 delayed concepts listed by Prompt 2.
- In learner-visible content, label this tier "80% Extension". Never call it "80% core".
- The 3 delayed concepts are mandatory: at least one extension pack must reference each delayed concept id in `delayedConceptIds`.
- Other extension topics come from real usage scenarios: advanced use, ecosystem, engineering, edge cases, debugging and testing, and production use. Do not pad with low-value or duplicate content.
- Extensions must not redefine or replace core concepts. They build on the core with deeper explanations and exercises.

## 3. Structure and naming

Extension content goes only under existing core chapters:

```text
<domain>/chapters/<core-chapter>/extensions/<pack-id>/
├─ pack.json
├─ theory.md
└─ exercises/[<language>/]<exercise-id>/
   ├─ meta.json
   ├─ README.md
   ├─ starter/
   ├─ grader/
   └─ solution/
```

- In `schemaVersion: 1`, do not create new top-level extension chapters. Place each topic under the most relevant existing chapter. If no existing chapter fits at all, stop and report instead of changing the schema structure.
- `pack.json.chapterId` must equal the containing chapter id; `pack.json.stage` must be `extension`.
- Extension exercise `meta.json.stage` must be `extension`; exercise ids are unique across the domain.
- Every extension pack has at least one extension exercise with starter code, trusted tests, a reference solution, a README, and public tests generated into `practice/` by the adapter.
- Extension pack ids must be unique. Do not reuse or modify core exercise ids.

## 4. Forbidden modifications

These files are protected core content and must be byte-identical after the extension stage:

- `prompt.txt`
- `domain.json`
- `methodology.json`
- Every core chapter's `chapter.json` and `theory.md`
- Every core exercise's `meta.json`, `README.md`, `starter/`, `grader/`, and `solution/`
- Existing core exercise ids and content hashes

Allowed additions:

- New `extensions/<pack-id>/` directories and their files.
- New extension exercise workspaces under `practice/`.
- Additive entries in a core practice workspace manifest only when the adapter explicitly requires them to register extension exercises. Never modify existing entries.

Take a snapshot of protected files before extension generation (record at least paths and hashes, or copy them to a temporary directory). Compare after generation. Fix any change before continuing.

The Skill does not create or write learner progress, dashboards, or other runtime state.

## 5. Scope and runtime boundary

- Extension content may be generated ahead of time. How a consumer displays or unlocks it is outside this Skill.
- The Skill does not create progress records, dashboards, CLI runtimes, or content-unlocking logic.
- `full100` means both content tiers are generated; it does not define runtime unlocking behavior.
- The generated extension also remains self-contained: the Skill validates its structure and, through the adapter, its reference solution and starter behavior.

## 6. Validation

After extension generation, run:

```bash
node <skill-dir>/scripts/check-content.mjs <domain-dir> --require-extension
node <skill-dir>/scripts/verify-content.mjs <domain-dir>
```

Also check by hand:

- The protected core file snapshot is unchanged.
- All 3 delayed concepts are covered.
- Every topic in the remaining knowledge map has an owner and is not omitted after generating only the delayed concepts.

If any check fails, do not report the extension as complete.
