# Template Notes

- These templates are starting points for the fields in `schemaVersion: 1`. Replace or remove every `<...>` placeholder before placing content in a domain. Do not leave placeholder content behind.
- The `methodology.json` template shows 3 core concepts. Real content must choose 3-5 core concepts for the domain and contain exactly 3 delayed concepts.
- Every exercise directory also needs `starter/`, `grader/`, and `solution/` directories with real files. When an exercise belongs to an extension pack, change `stage` in `exercise-meta.json` to `extension`.
- Adapter ids must match a directory under the Skill's `adapters/` directory. The bundled adapters are `rust-cargo` and `java-javac`.
- Exercises may be grouped under a language directory, for example `exercises/java/<exercise-id>/`. Set `meta.language` to the language directory name and store learner practice under `practice/<language>/<exercise-id>/`.
- Validate structure with `../../scripts/check-content.mjs` and run reference/starter tests with `../../scripts/verify-content.mjs`.
- The templates themselves are not valid domain content.
- At least one guide chapter's theory must contain both literal tier labels `20%` and `80%`. Label each core chapter and extension pack with its tier, and follow `../../references/writing-style.md` for theory prose.
