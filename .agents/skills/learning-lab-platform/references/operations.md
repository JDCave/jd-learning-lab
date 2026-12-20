# Platform Operations

This Skill manages four operations. If the user has not explicitly selected one, confirm it with a single-select question before running the management script.

## Common execution

```bash
node <skill-dir>/scripts/manage.mjs <init|load|update|doctor> --root <repo-root>
```

`--root` defaults to the current working directory. The Skill script is the source of platform installation and update behavior; do not recreate its file copy logic by hand.

## File ownership

| Path | Owner |
|---|---|
| `platform/**` | Platform; initialized and updated by this Skill |
| `package.json` `lab:*` scripts | Platform; merged by this Skill |
| `data/progress.json` | Platform runtime; preserved by init/update |
| `.lab-backups/**` | Backup files created by update |
| `domains/<domain>/**` | Domain pack; never modified by this Skill |

## `init`

Preconditions:

- The repository root exists.
- `platform/` does not exist.
- If root `package.json` exists, it is valid JSON and has no conflicting `lab:*` script entries.

Actions:

1. Copy the bundled `assets/platform-template/platform/` tree to `<repo>/platform/`.
2. Create or merge the root `package.json` script entries for `lab:start`, `lab:verify`, `lab:status`, and `lab:doctor`. Other root package fields and scripts are preserved.
3. Create `data/progress.json` with the empty schema if it does not exist.
4. Report the installed platform version and the next command.

`init` does not create, modify, or delete any domain pack. Existing domain packs under `domains/` are ignored during installation and become visible to the platform.

## `load`

Preconditions:

- A platform is installed (`platform/` and its runtime files exist).
- `domains/` contains one or more candidate domain directories.

Actions:

1. Discover directories directly under `domains/` containing `domain.json`.
2. Validate each candidate using the installed platform's domain loader.
3. Report every valid domain and every validation error.
4. Do not copy, rewrite, or delete domain files. Do not change progress records.

Loading is discovery-based: the runtime reads domain packs on demand, so a valid pack becomes visible without a central registry. Empty directories and directories without `domain.json` are ignored.

## `update`

Preconditions:

- A platform is installed and `platform/platform.json` is readable.
- The template in this Skill is available.

Actions:

1. Create a backup under `.lab-backups/platform-<timestamp>/` containing the existing `platform/` tree and root `package.json`.
2. Copy the bundled platform template over the existing platform files.
3. Merge `lab:*` scripts into the root `package.json`.
4. Preserve `data/`, all domain packs, and unrelated files.
5. Report the previous/new platform versions and the backup path.

Update does not redesign the UI. The bundled dashboard template is the presentation version for this platform release; visual redesign is a separate UI task.

If update replaces modified platform files, the backup is the recovery path. Never remove or migrate domain content.

## `doctor`

Preconditions:

- A platform is installed.

Behavior:

- Delegate to the installed platform's runtime health check.
- Check platform files, root scripts, progress JSON, domain pack loading, adapter presence, and required local toolchain commands.
- Report warnings and errors separately and exit non-zero on failures.

Doctor is diagnostic only. It must not modify domain content, progress, or platform files.

## Failure policy

- Stop on the first blocking precondition failure.
- Do not write partial platform files when a precondition is not met.
- Report the exact failing check and what the user can do next.
- Never convert a missing toolchain or missing adapter into a passing verification result.
