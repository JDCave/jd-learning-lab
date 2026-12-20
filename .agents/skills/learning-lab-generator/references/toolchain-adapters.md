# Toolchain Adapter Contract

This Skill is self-contained. Toolchain support lives under `<skill-dir>/adapters/<adapter-id>/` and requires no external dashboard, CLI runtime, or progress store.

## 1. Adapter selection

- `domain.json.toolchain` is the default adapter id for the domain.
- An exercise's `meta.json.adapter` selects the adapter used for that exercise.
- An adapter id must match a directory under `<skill-dir>/adapters/` that contains `README.md` and `verify.mjs`.
- The adapter README defines the source layout, public tests, trusted tests, and commands for that toolchain.
- Bundled adapters: `rust-cargo` and `java-javac`.
- If the required adapter is missing, stop and report it. Never invent a test layout or claim that an exercise is verifiable.

## 2. Files shared by adapters

Every exercise uses the same content skeleton:

```text
exercises/<exercise-id>/
├─ meta.json
├─ README.md
├─ starter/       # initial learner source files
├─ grader/        # trusted tests
└─ solution/      # reference solution
```

- `starter/` is the initial learner state. `solution/` is a complete reference implementation. Both use the same relative layout as `meta.editablePaths`.
- `grader/` contains trusted tests. Its exact layout is defined by the adapter.
- The IDE workspace is `practice/` at the domain root. Its structure and public tests are defined by the adapter.
- Adapter verification must use only `starter/`, `grader/`, and `solution/`. It must not trust tests or manifests from the learner's `practice/` workspace.

Exercises may be nested under a language directory, for example
`exercises/java/<exercise-id>/`. The adapter id still selects the toolchain;
the language directory selects the learner practice folder, normally
`practice/<language>/<exercise-id>/`. `meta.language` must match the containing
language directory when that layout is used.

## 3. `verify.mjs` interface

Each adapter provides an ES module at `adapters/<adapter-id>/verify.mjs` that exports:

```js
export async function verifyExercise({ exerciseDir, meta }) {
  // Build isolated temporary projects as required by the adapter.
  // Return the validation result.
  return {
    solutionPassed: true,
    starterFailed: true,
    detail: 'human-readable summary'
  };
}
```

Requirements:

- `solutionPassed` must be `true` only when the reference solution passes trusted tests with at least one test actually executed.
- `starterFailed` must be `true` only when the starter fails the trusted tests.
- The adapter must use temporary directories, remove them afterwards, and must not modify the exercise directory or any learner progress state.
- If the local toolchain is unavailable, throw an error with a clear message. Do not return a passing result.
- The adapter's README must document its source layout, test layout, limitations, and version assumptions.

## 4. Runner

```bash
node <skill-dir>/scripts/verify-content.mjs <domain-dir> [--exercise <exercise-id>]
```

The runner discovers exercises, loads the adapter named by each `meta.json`, calls `verifyExercise`, and reports each result. It exits successfully only if every reference solution passes and every starter fails as expected. It writes only to temporary directories and does not manage learner progress.
