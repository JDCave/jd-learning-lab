# Lab Content Schema (schemaVersion 1)

This is the domain-pack structure owned by this Skill. The Skill is self-contained; consuming the pack does not require any external dashboard, CLI runtime, or progress store. Consumers that read this pack should use the same field names and directory conventions.

## 1. Directory conventions

```text
<workspace>/
└─ <domain>/                    # target domain; directory name must equal domain.id
   ├─ prompt.txt                # four-prompt source for this domain
   ├─ domain.json
   ├─ methodology.json
   ├─ chapters/
   │  ├─ 00-guide/
   │  │  ├─ chapter.json
   │  │  ├─ theory.md
   │  │  └─ exercises/          # optional guide exercises; when present, follow the exercise layout
   │  ├─ 01-<slug>/
   │  │  ├─ chapter.json
   │  │  ├─ theory.md
   │  │  ├─ exercises/
   │  │  │  └─ [<language>/]<exercise-id>/
   │  │  │     ├─ meta.json
   │  │  │     ├─ README.md
   │  │  │     ├─ starter/      # initial learner source files
   │  │  │     ├─ grader/       # trusted tests
   │  │  │     └─ solution/     # reference solution
   │  │  └─ extensions/
   │  │     └─ <pack-id>/
   │  │        ├─ pack.json
   │  │        ├─ theory.md
   │  │        └─ exercises/[<language>/]<exercise-id>/...
   │  ├─ ...
   │  ├─ 06-weekly-mvp/
   │  └─ 07-review/             # optional
   └─ practice/                 # IDE workspace; structure defined by the adapter
```

Core rules:

- The directory name is the id. `domain.id`, the chapter directory name and `chapter.id`, the exercise directory name and `exercise.id`, and the extension pack directory name and `pack.id` must agree.
- Exercises may be stored directly under `exercises/<exercise-id>/` (legacy) or grouped by language as `exercises/<language>/<exercise-id>/`. Language directory names use `[a-z][a-z0-9-]*`, for example `java` or `python`. When an exercise is under a language directory, `meta.json.language` is required and must equal that directory name. A language-grouped domain keeps one domain pack while allowing future languages to add sibling exercise directories under the same chapters.
- Exercise ids are unique across the domain. Extension pack ids are unique across the domain. Core concept ids and delayed concept ids are unique inside `methodology.json`.
- All top-level `chapters/*` are core chapters and must have `stage: "core"`. Extension content goes only under existing chapters in `extensions/`. `schemaVersion: 1` does not create top-level extension chapters.
- Chapter theory is always `theory.md` in the chapter directory. Extension pack theory is `theory.md` in the pack directory.
- Every exercise directory must contain `meta.json`, `README.md`, `starter/`, `grader/`, and `solution/`. `starter/`, `grader/`, and `solution/` must each contain at least one file. Public tests and the IDE workspace are produced by the adapter in `practice/`.
- `practice/` must exist. Its internal structure is defined by `adapters/<adapter-id>/README.md` in this Skill, not hard-coded here. Language-grouped packs normally use `practice/<language>/<exercise-id>/`; legacy packs may use `practice/<exercise-id>/`.
- The starter, solution, and practice workspace use the same relative layout for the paths listed in `editablePaths`. The starter is the initial learner state; the solution is a complete reference implementation.
- Learner progress is outside the scope of this Skill and of the domain pack. The Skill does not create or manage progress state.

### Tier semantics and visible labels

- `stage: "core"` is the **20% Core** tier: the 3-5 core concepts, their chapters, exercises, and the weekly MVP. Prompt 1's "about 80% of usage scenarios" is a coverage claim for this tier.
- `stage: "extension"` is the **80% Extension** tier: the delayed concepts and the remaining advanced or ecosystem topics. This is a separate 80% notion; never label extension content as "80% core".
- `excludedNaturalItems` are practice basics. They are not part of the generated lessons of either tier.
- At least one guide chapter's `theory.md` must show a readable map of both tiers and contain the literal labels `20%` and `80%`. Every core chapter and extension pack must identify its tier in learner-visible text.
- `stage` in metadata is authoritative. A learner-visible label must not contradict it.

## 2. `domain.json`

| Field | Type | Requirement |
|---|---|---|
| `schemaVersion` | integer | Must be `1` |
| `id` | string | Domain id; must equal the directory name; use a stable lowercase identifier |
| `title` | string | Display title |
| `description` | string | One-sentence scope of the domain |
| `language` | string | Content language, for example `en` or another BCP 47 tag |
| `toolchain` | string | Default toolchain adapter id, for example `rust-cargo`; must identify an adapter under this Skill's `adapters/` directory |
| `order` | number | Sort order hint for consumers |

## 3. `methodology.json`

Must contain the structured form of the four prompt outputs:

```json
{
  "schemaVersion": 1,
  "sourcePrompt": "prompt.txt",
  "coreConcepts": [
    {
      "id": "C1",
      "title": "Core concept name",
      "whyImportant": "Why it matters",
      "scenarios": ["A real high-frequency scenario"],
      "coverageRationale": "Why these core concepts cover most everyday scenarios",
      "analogy": "An everyday-life analogy"
    }
  ],
  "excludedNaturalItems": [
    {
      "item": "Knowledge inevitably encountered in practice",
      "whereEncountered": "Where the learner meets it in setup or exercises"
    }
  ],
  "delayedConcepts": [
    {
      "id": "D1",
      "title": "Delayable concept",
      "whyDelayable": "Why it can be learned later",
      "impactIfSkipped": "Impact of not learning it now"
    }
  ],
  "weeklyMvp": {
    "title": "Weekly MVP",
    "goal": "Minimum viable goal",
    "estimatedDays": 7,
    "chapterId": "06-weekly-mvp"
  },
  "mentalModel": {
    "title": "Mental model name",
    "statement": "One-sentence principle",
    "explanation": "Explanation",
    "expertVsNovice": "Key difference between experts and ordinary practitioners"
  }
}
```

Constraints:

- `coreConcepts` must contain **3-5** items; each item has complete fields, non-empty `scenarios`, and non-empty `coverageRationale` and `analogy`.
- `delayedConcepts` must contain **exactly 3** items; all fields are complete.
- `weeklyMvp.estimatedDays` must be an integer from 1 to 7; `weeklyMvp.chapterId` must point to a chapter with `kind: "mvp"`.
- `mentalModel` has one primary principle and all four fields are non-empty.
- `sourcePrompt` is optional; when present, the referenced file must exist.

## 4. `chapter.json`

```json
{
  "schemaVersion": 1,
  "id": "01-ownership",
  "title": "Ownership",
  "order": 10,
  "stage": "core",
  "kind": "concept",
  "estimatedMinutes": 45,
  "coreConceptIds": ["C1"]
}
```

Field requirements:

- `schemaVersion` must be `1`; `id` must equal the directory name; `title`, `order`, and `estimatedMinutes` are required and `estimatedMinutes > 0`.
- `stage` can only be `core`.
- `kind` can only be `guide`, `concept`, `mvp`, or `review`.
- `coreConceptIds` is an array of strings. When `kind: "concept"`, it must be non-empty and every id must exist in `methodology.json.coreConcepts`.
- Core content must contain at least one `guide`, one `concept`, and one `mvp` chapter. `review` is optional.
- Every `concept` chapter has at least one exercise. Every `mvp` chapter has at least one exercise.
- Every core concept must appear in at least one `concept` chapter's `coreConceptIds` and in at least one core exercise's `concepts`.
- The combined exercise concept tags of the chapter referenced by `weeklyMvp.chapterId` must cover all core concepts.

## 5. Exercise `meta.json`

```json
{
  "schemaVersion": 1,
  "id": "01-01",
  "title": "Exercise title",
  "stage": "core",
  "adapter": "rust-cargo",
  "language": "rust",
  "concepts": ["C1"],
  "estimatedMinutes": 15,
  "editablePaths": ["src"]
}
```

Field requirements:

- `schemaVersion` must be `1`; `id` must equal the exercise directory name and be unique across the domain.
- `stage` must match the level: chapter exercises use `core`; extension pack exercises use `extension`.
- `adapter` must be a non-empty string naming an adapter present under this Skill's `adapters/` directory.
- `language` is optional for legacy direct exercises and required when the exercise is under a language directory. It uses a lowercase identifier such as `java` and must equal the containing language directory.
- `concepts` is an array of non-empty strings. Exercises in `guide` and `review` chapters may use an empty array:
  - Core exercise concept tags must be ids from `methodology.json.coreConcepts`.
  - Extension exercise tags support search and coverage notes and may include core concept ids and extension topic names.
- `estimatedMinutes` must be greater than 0. `editablePaths` must contain at least one entry; its meaning is defined by the adapter.
- Each exercise's `starter/`, `grader/`, and `solution/` must contain at least one file, and `README.md` must exist. `starter/` and `solution/` use the same relative layout as the paths in `editablePaths`.

## 6. Extension pack `pack.json`

```json
{
  "schemaVersion": 1,
  "id": "shared-ownership",
  "title": "Shared ownership and interior mutability",
  "stage": "extension",
  "chapterId": "01-ownership",
  "delayedConceptIds": ["D1"],
  "topics": ["Shared ownership", "Interior mutability"],
  "estimatedMinutes": 90
}
```

Field requirements:

- Located at `<core-chapter>/extensions/<pack-id>/`; `id` must equal the directory name and be unique across the domain.
- `stage` must be `extension`; `chapterId` must equal the parent chapter id.
- `delayedConceptIds` must be an array; every element must exist in `methodology.json.delayedConcepts`. It may be empty for an individual pack, but **all packs together must cover all 3 delayed concepts**.
- `topics` must contain at least one non-empty string; `estimatedMinutes > 0`.
- `theory.md` must exist. The pack must contain at least one exercise with `stage: "extension"`, and each exercise follows the exercise directory conventions.
- Extension mode does not create new top-level chapters. If no existing chapter fits, stop and report instead of changing the structure.

## 7. Adapter boundary

This schema constrains the common content structure. Source directories, public test locations, trusted test layout, test commands, and timeouts are defined by this Skill's `adapters/<adapter-id>/README.md`. Read that document before generating `starter/`, `grader/`, `solution/`, and `practice/`. Never invent an adapter structure that has no adapter implementation.

## 8. Validation

`scripts/check-content.mjs` validates structure, prompt counts, required files, and adapter availability, and applies mode-specific constraints for core and extension phases. It also requires at least one guide chapter's `theory.md` to contain both literal tier labels `20%` and `80%`.

`scripts/verify-content.mjs` delegates to the exercise adapters to build temporary projects from `starter/`, `grader/`, and `solution/`; reference solutions must pass trusted tests and starter code must fail. Neither script runs a learner-facing runtime or manages progress.
