# Platform Specification

The Learning Lab platform is a local runtime installed at a repository root. It is independent of the content generator: it reads domain packs and does not import or invoke `learning-lab-generator`.

## 1. Repository layout

```text
<repo>/
├─ package.json                  # lab:* script entries (merged)
├─ platform/
│  ├─ README.md
│  ├─ platform.json              # platformVersion and schemaVersion
│  ├─ cli.mjs                    # start / verify / status / doctor
│  ├─ server.mjs                 # local HTTP server and pages
│  ├─ adapters/                  # learner verification adapters
│  ├─ lib/                       # domain discovery, progress, views, markdown, doctor
│  └─ web/                       # styles.css and app.js
├─ data/
│  └─ progress.json              # learner pass records
└─ domains/
   └─ <domain>/                  # one or more read-only domain packs
```

`platform/` and `data/` are platform-owned. Directories under `domains/` such as `domains/rust`, `domains/algorithms`, or `domains/java` are domain packs and are not modified by platform operations.

## 2. Domain discovery

- A domain pack is a directory directly under `domains/` containing `domain.json`.
- Hidden directories, empty directories, and directories without `domain.json` are ignored. The directory name must equal the domain id in `domain.json`.
- The platform reads, but does not modify:
  - `domain.json` for domain identity and metadata;
  - `methodology.json` for the 20% Core and delayed-concept summary;
  - `chapters/<chapter>/chapter.json` and `theory.md`;
   - chapter exercises (`exercises/[<language>/]<exercise-id>/meta.json`, `README.md`, and trusted `grader/` files);
  - extension packs under `chapters/<chapter>/extensions/<pack-id>/`;
   - legacy `practice/<exercise-id>/` or language-grouped `practice/<language>/<exercise-id>/` for learner-editable files.
- The platform derives tier labels from metadata: `stage: "core"` is **20% Core**, and `stage: "extension"` is **80% Extension**.
- Invalid domain packs are skipped by pages and are reported by `lab:doctor` and `manage.mjs load`.

## 3. Runtime commands

Installed scripts in the root `package.json`:

```bash
npm run lab:start       # start the local dashboard
npm run lab:verify      # verify learner practice and update progress
npm run lab:status      # print progress summaries
npm run lab:doctor      # check platform, domains, data, and tools
```

Start behavior:

- `lab:start` binds to `127.0.0.1` only.
- It prints the selected URL and opens the default browser. `--port <port>` and `--no-open` are supported.
- If the default port is occupied, the server falls back to an available port and prints the actual URL.

Verification commands:

```bash
npm run lab:verify -- --exercise rust/ownership-01
npm run lab:verify -- --domain rust
```

- `--exercise <domain>/<exercise-id>` verifies one exercise.
- `--domain <domain-id>` verifies every unpassed, currently unlocked exercise in that domain.
- Core exercises use the core `stage`; extension exercises are eligible only after all core exercises pass.
- Exit code is 0 only when every targeted exercise passes.

Status and doctor print human-readable summaries. Doctor exits non-zero if any required check fails.

## 4. Dashboard routes

- `/` - home with domain cards, the next learning action, and tier progress.
- `/progress` - all-domain progress overview with per-chapter, per-exercise pass state.
- `/domain/<domain-id>` - redirects to the guide chapter when one exists, otherwise the first chapter.
- `/domain/<domain-id>/chapter/<chapter-id>` - theory page with chapter navigation and progress rail.
- `/domain/<domain-id>/pack/<pack-id>` - extension pack theory page; available only after core completion.
- `/domain/<domain-id>/exercise/<exercise-id>` - exercise README and verification panel; no code editor.
- `/api/verify` - POST `{ "domainId", "exerciseId" }`, returns `{ "passed", "detail", "progress" }` after verification. `progress` is a compact updated summary with `corePassed`, `coreTotal`, `extensionPassed`, and `extensionTotal`.
- `/assets/styles.css` and `/assets/app.js` - dashboard assets.

The dashboard displays **20% Core** and **80% Extension** progress separately. Extension content is hidden and not verifiable until all core exercises pass.

## 5. Progress model

Progress is stored in `data/progress.json`:

```json
{
  "schemaVersion": 1,
  "domains": {
    "rust": {
      "exercises": {
        "ownership-01": {
          "passedAt": "2026-01-01T00:00:00.000Z",
          "lastVerifiedAt": "2026-01-01T00:00:00.000Z"
        }
      }
    }
  }
}
```

Rules:

- A pass record is written only after a successful trusted-test verification.
- Failures produce no pass record and do not remove an existing pass.
- Re-verifying a passed exercise does not duplicate progress; it may refresh `lastVerifiedAt`.
- Writes are atomic; the platform does not store credentials or learner code.
- The platform does not track content-generation state; it only tracks pass state by domain and exercise id.

## 6. Extension gating

- `stage: "extension"` exercises are shown only when all `stage: "core"` exercises in the domain have pass records.
- When extension content exists but core is incomplete, the dashboard shows the extension tier as locked.
- When no extension content exists, the dashboard labels the tier as not generated.
- `lab:verify` rejects explicit verification of locked extension exercises.

## 7. Versioning

`platform/platform.json` contains:

```json
{
  "platformVersion": "0.1.0",
  "schemaVersion": 1
}
```

`update` replaces platform code from the versioned template in the Skill, preserves domain packs and `data/`, and creates a backup before overwriting.

## 8. Boundaries

- The platform does not generate or edit domain content.
- The platform does not require the content generator Skill at runtime.
- The platform has no login, account, cloud sync, or multi-user features.
- The local dashboard is a reading, navigation, and progress surface. Code editing remains in the learner's IDE.
