# rust-cargo Adapter

Bundled adapter for Rust Cargo exercises.

## Layout for an exercise

The common exercise files are defined in `references/lab-schema.md`. For this adapter:

```text
exercises/<exercise-id>/
├─ meta.json
├─ README.md
├─ starter/src/lib.rs      # or src/main.rs, plus optional modules
├─ grader/tests/*.rs        # trusted integration tests
└─ solution/src/lib.rs      # reference solution, same editable layout
```

Rules:

- `meta.id` must be a valid Cargo package name matching `[a-z][a-z0-9-]*`. The sandbox package uses this name. The crate identifier is the id with `-` replaced by `_`.
- `starter/` and `solution/` must contain at least `src/lib.rs` or `src/main.rs`. Other files under `src/` are copied as-is.
- `grader/` must contain at least one Rust test file under `grader/tests/`. Add `#[test]` functions. Integration tests import the crate by its crate identifier, for example:
  ```rust
  use ex_1::add;
  ```
- Do not put a `Cargo.toml` in `starter/`, `solution/`, or `grader/`. The adapter generates a canonical manifest for each temporary project.
- Do not rely on external crates in version 1. The adapter uses `edition = "2021"` and runs `cargo test --offline`; the exercises should use the standard library only.
- `meta.editablePaths` should reference the editable source directory, normally `["src"]`.
- `solution/` must be complete; `starter/` must not contain the completed solution.

## What verification does

For each exercise, the adapter:

1. Copies `starter/` and `grader/` into one temporary Cargo package and `solution/` and `grader/` into another.
2. Generates a canonical `Cargo.toml` for each package.
3. Runs `cargo test --offline --color never` with a timeout.
4. Requires the solution run to pass with at least one executed test.
5. Requires the starter run to fail.

The adapter returns a compact summary. Compilation failures of the starter count as starter failure. A solution that compiles but executes zero tests is a failure.

## Public tests and IDE workspace

The domain-level `practice/` directory is the learner's IDE workspace. Generate it as a Cargo workspace:

```text
practice/
├─ Cargo.toml                       # workspace including all exercise crates
├─ <exercise-id>/
│  ├─ Cargo.toml                    # package name = exercise id, edition 2021
│  ├─ README.md                     # exercise instructions
│  ├─ src/...                       # copied from starter/
│  └─ tests/public.rs               # public tests for local feedback
```

- The public tests should let learners run `cargo test -p <exercise-id>` from `practice/`.
- Public tests are for local feedback. They are not used by the adapter's trusted verification.
- When adding extension exercises, add their crates to the workspace and add the corresponding `practice/` crates additively.

## Commands

```bash
node <skill-dir>/scripts/verify-content.mjs <domain-dir>
node <skill-dir>/scripts/verify-content.mjs <domain-dir> --exercise <exercise-id>
```

The local `cargo` executable must be on `PATH`.
