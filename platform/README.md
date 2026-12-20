# Learning Lab Platform

This directory contains the local Learning Lab runtime installed by the `learning-lab-platform` Skill. The platform discovers domain packs under `domains/`, serves a local dashboard, verifies learner practice, and records pass progress.

## Commands

```bash
npm run lab:start       # start the dashboard at 127.0.0.1
npm run lab:verify      # verify learner practice
npm run lab:status      # print progress summaries
npm run lab:doctor      # check platform, domains, and tools
```

Examples:

```bash
npm run lab:verify -- --exercise rust/ownership-01
npm run lab:verify -- --domain rust
```

## Layout

- `cli.mjs` - command line entry point.
- `server.mjs` - local HTTP server and dashboard routes.
- `lib/` - domain discovery, progress storage, Markdown rendering, views, and doctor.
- `adapters/` - verification adapters. The bundled adapters are `rust-cargo` and
  `java-javac`.
- `web/` - styles, browser script, and favicon.
- `platform.json` - platform and schema versions.

## Domain packs

Each directory under `domains/` containing `domain.json` is discovered automatically. The directory name must equal `domain.json.id`. Domain packs are read-only to the platform. Hidden directories, empty directories, and directories without `domain.json` are ignored.

Invalid domain packs are skipped by dashboard pages and reported by `npm run lab:doctor`. Empty extension tiers are labeled as not generated. Extension exercises remain locked until all core exercises pass.

## Progress

Pass progress is stored in `data/progress.json`. A pass is written only after an official verification succeeds. Failed verification does not change pass progress.

## Verification

Official verification uses trusted tests from the exercise's `grader/` directory and learner-editable files from the learner practice folder listed in `meta.json.editablePaths`. The practice folder is `practice/<exercise-id>/` for legacy packs and `practice/<language>/<exercise-id>/` for language-grouped packs. The platform never trusts build files or public tests in `practice/`. The learner-facing dashboard does not contain a code editor.

See the `learning-lab-platform` Skill references for the full platform and UI contracts.
