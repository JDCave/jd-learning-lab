# java-javac Adapter

Bundled adapter for Java exercises that use the JDK directly. It uses `javac` and
`java` without Maven, Gradle, JUnit, or network access.

## Layout for an exercise

The common exercise files are defined in `references/lab-schema.md`. For this
adapter, an exercise is stored directly under `exercises/` (legacy, language not
specified by a directory) or under `exercises/<language>/<exercise-id>/`:

```text
exercises/[<language>/]<exercise-id>/
├─ meta.json
├─ README.md
├─ starter/src/*.java        # initial learner source files
├─ grader/tests/TestMain.java
└─ solution/src/*.java       # reference solution, same editable layout
```

Rules:

- `meta.id` must match `[a-z0-9][a-z0-9-]*`. It is the exercise directory name,
  not necessarily a Java class name.
- When the exercise lives under a language directory, `meta.language` must equal
  that directory name. Language directory names use
  `[a-z][a-z0-9-]*`, for example `java` or `python`.
- `starter/` and `solution/` must each contain at least one `.java` file under
  `src/`. Other files under `src/` are copied as-is.
- `grader/tests/TestMain.java` is required. It is the trusted test entry point and
  must contain `public static void main(String[] args)`.
- Put learner-visible classes in the default package. The adapter compiles every
  `.java` file in the sandbox and runs `TestMain` from the default package.
- `starter/` and `solution/` must not depend on external libraries. The adapter
  uses the JDK standard library only.
- `grader/tests/TestMain.java` must print a final line in this exact form:

  ```text
  SUMMARY passed=<n> failed=<n>
  ```

  It must exit with code 0 when every trusted test passes and non-zero when any
  test fails. Tests should catch per-test failures so the summary line is still
  printed.
- `meta.editablePaths` should normally be `["src"]`.
- `solution/` must be complete; `starter/` must not contain the completed
  solution.

## What verification does

For each exercise, the adapter:

1. Copies `starter/` and `grader/` into one temporary directory and `solution/`
   and `grader/` into another.
2. Compiles all Java sources with `javac --release 17 -encoding UTF-8`.
3. Runs `java -cp <classes> TestMain` with a timeout.
4. Requires the solution run to compile, execute at least one test, report zero
   failed tests, and exit with code 0.
5. Requires the starter run to fail. A starter compilation failure counts as a
   starter failure.

The adapter removes its temporary directories after the run. It never reads
manifests or tests from `practice/` and never writes learner progress.

## Practice workspace and public tests

The platform adapter for Java expects learner practice files under:

```text
<domain>/practice/<language>/<exercise-id>/
├─ src/...                    # learner-editable source from starter/
└─ tests/TestMain.java        # public tests for local feedback
```

The generator's content verification does not use `practice/`. Learners can run
public tests from the practice exercise directory with:

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

List source files explicitly when a shell does not expand wildcards. The
generated exercises use `src/Solution.java` and `tests/TestMain.java`.

## Commands

```bash
node <skill-dir>/scripts/verify-content.mjs <domain-dir>
node <skill-dir>/scripts/verify-content.mjs <domain-dir> --exercise <exercise-id>
```

The local JDK must provide `javac` and `java` on `PATH`. The adapter is tested
with JDK 25 and compiles sources with the Java 17 language/API level.
