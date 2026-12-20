# Learner Verification

The platform verifies learner practice with trusted tests from the domain pack and writes pass progress only when verification succeeds.

## 1. Trust boundary

For an exercise in a domain pack:

- Learner-editable files come only from the learner practice folder (`practice/<exercise-id>/` for legacy packs, `practice/<language>/<exercise-id>/` for language-grouped packs) paths listed in the exercise `meta.json.editablePaths`.
- Trusted tests come only from the exercise's `grader/` directory in the content pack.
- The platform generates its own canonical project manifest for each toolchain; it does not use the learner's build files (for example `Cargo.toml` or any Java build configuration).
- The learner's `practice/.../tests/public.rs` and any other tests in `practice/` are never part of official verification.
- Official verification uses temporary directories and does not modify the learner's practice workspace.

## 2. Verification flow

1. Resolve the domain and exercise. Reject a locked extension exercise.
2. Read trusted files from `chapters/.../exercises/<exercise-id>/grader/`.
3. Create an isolated temporary project.
4. Copy the exercise's editable paths from the learner's practice folder into the temporary project.
5. Copy trusted files from the grader into the temporary project.
6. Ask the configured adapter to run trusted tests and report a pass/fail result.
7. On success, write a pass record to `data/progress.json`. On failure, do not change pass progress.

A pass requires an actual test run with at least one executed test and no failures. A compile failure, timeout, zero-test run, missing toolchain, or adapter error is not a pass.

## 3. Bundled Rust adapter

The template ships `platform/adapters/rust-cargo/`. It verifies a Cargo exercise as follows:

- The exercise id is used as the sandbox package name.
- The sandbox manifest is generated for Rust edition 2021 with no external dependencies in platform version 0.1.0.
- Trusted files are copied from `grader/` into the sandbox; generated Rust packs put integration tests under `grader/tests/`.
- Learner source is copied from the paths in `meta.editablePaths` under `practice/<exercise-id>/` into the sandbox; generated Rust packs use `src`.
- `cargo test --offline --color never` runs with a timeout.
- Output is parsed for executed/passed/failed tests; the pass condition also requires exit code 0.

The adapter must not trust the practice workspace's Cargo manifest or public tests. If `cargo` is not available, verification fails with a clear error and no pass record is written.

## 4. Bundled Java adapter

The template ships `platform/adapters/java-javac/`. It verifies a Java exercise without Maven, Gradle, JUnit, or network access:

- `meta.language` selects the practice language directory, for example `java`; its default is `java`. Practice source is read from `practice/<language>/<exercise-id>/`.
- Learner source is copied from paths such as `src` under that practice folder into a temporary project.
- Trusted tests come only from the exercise's `grader/` directory. The entry point is `grader/tests/TestMain.java`, which prints `SUMMARY passed=<n> failed=<n>` and exits 0 only when all tests pass.
- The sandbox compiles all sources with `javac --release 17 -encoding UTF-8` and runs `java -cp classes TestMain`, with timeouts.
- A pass requires exit code 0, at least one passed test, and zero failed tests.

The adapter must not trust manifests or public tests in `practice/`. If the JDK is unavailable, verification fails with a clear error and no pass record is written.

## 5. Commands and API

CLI:

```bash
npm run lab:verify -- --exercise rust/ownership-01
npm run lab:verify -- --domain rust
```

- `--exercise` verifies one exercise.
- `--domain` verifies all unpassed, currently unlocked exercises in the domain.
- A locked extension exercise is rejected.
- Exit code 0 means all targeted exercises passed; otherwise the command exits non-zero.

HTTP:

```text
POST /api/verify
Content-Type: application/json

{ "domainId": "rust", "exerciseId": "ownership-01" }
```

Response data includes:

```json
{
  "passed": true,
  "detail": "exit=0, passed=5, failed=0",
  "progress": {
    "corePassed": 1,
    "coreTotal": 6,
    "extensionPassed": 0,
    "extensionTotal": 0
  }
}
```

The dashboard's verify button uses this endpoint; it does not expose a code editor.

## 6. Progress semantics

- One pass record per domain and exercise id.
- Pass progress is sticky. Failed verification does not remove a prior pass.
- Re-verification of a passed exercise does not duplicate progress.
- Failed verification leaves the progress file unchanged.
- The platform does not store source code, answers, or credentials in progress data.
- Extension exercises are eligible only after every core exercise has a pass record.

## 7. Adding adapters

Platform adapters live under `platform/adapters/<adapter-id>/` and are selected by `meta.json.adapter`. An adapter should expose a learner verification function, define its trusted test and practice layouts in its README, use temporary directories, enforce a timeout, and return a structured pass/fail result. If an adapter is absent, the platform reports an error rather than treating the exercise as verified.

The platform must not require the content generator Skill to verify learner code.
