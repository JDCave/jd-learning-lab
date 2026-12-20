# java-javac Learner Verification Adapter

This adapter verifies a Java exercise with trusted tests and the JDK. It does
not use Maven, Gradle, JUnit, or network access.

## Layout expected by the adapter

```text
<domain>/
├─ practice/
│  └─ <language>/                    # for example java
│     └─ <exercise-id>/
│        ├─ src/...                  # learner-editable source
│        └─ tests/TestMain.java      # public tests; not used for verification
└─ chapters/.../<language>/<exercise-id>/   # language directory optional for legacy packs
   ├─ meta.json                      # includes adapter, language, editablePaths
   ├─ README.md
   ├─ starter/src/*.java
   ├─ grader/tests/TestMain.java     # trusted tests
   └─ solution/src/*.java
```

- `meta.language` selects the practice language directory. When it is absent,
  the adapter defaults to `java`. Use `"language": "java"` in generated Java
  exercises.
- `meta.editablePaths` lists paths such as `["src"]` that are copied from
  `practice/<language>/<exercise-id>/` into the sandbox. Trusted files come only
  from the exercise's `grader/` directory.
- The sandbox compiles all Java files and runs `TestMain` from the default
  package. Trusted tests must print `SUMMARY passed=<n> failed=<n>` and exit 0
  only when all tests pass.
- The learner's public tests and any build files under `practice/` are ignored.

## Verification run

```bash
javac --release 17 -encoding UTF-8 -d classes <sources>
java -cp classes TestMain
```

Both commands run with a 180-second timeout. A pass requires exit code 0, at
least one passed test, and zero failed tests. A compile failure, timeout,
missing TestMain, zero-test run, or adapter error is not a pass.

The JDK (`javac` and `java`) must be available on `PATH`. The adapter is tested
with JDK 25 and compiles sources at the Java 17 language/API level.
