import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadAllDomainPacks } from './pack.mjs';
import { readProgress } from './progress.mjs';

function hasFile(file) {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}

function hasDir(dir) {
  try {
    return fs.statSync(dir).isDirectory();
  } catch {
    return false;
  }
}

function commandAvailable(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 15000 });
  return result.status === 0;
}

export function runDoctor(root) {
  const entries = [];
  const add = (level, message) => entries.push({ level, message });

  const nodeMajor = Number(process.versions.node.split('.')[0]);
  if (Number.isFinite(nodeMajor) && nodeMajor >= 18) {
    add('ok', `Node.js ${process.versions.node}`);
  } else {
    add('fail', `Node.js ${process.versions.node} is older than the required 18`);
  }

  const platformFile = path.join(root, 'platform', 'platform.json');
  if (hasFile(platformFile)) {
    try {
      const platform = JSON.parse(fs.readFileSync(platformFile, 'utf8'));
      add('ok', `platform ${platform.platformVersion ?? 'unknown'} (schema ${platform.schemaVersion ?? 'unknown'})`);
    } catch (error) {
      add('fail', `platform.json cannot be parsed: ${error.message}`);
    }
  } else {
    add('fail', 'platform/platform.json is missing');
  }

  for (const relative of ['platform/cli.mjs', 'platform/server.mjs', 'platform/web/styles.css', 'platform/web/app.js']) {
    if (hasFile(path.join(root, relative))) {
      add('ok', `${relative} present`);
    } else {
      add('fail', `${relative} is missing`);
    }
  }

  const packageFile = path.join(root, 'package.json');
  if (hasFile(packageFile)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageFile, 'utf8'));
      const scripts = packageJson.scripts ?? {};
      const required = ['lab:start', 'lab:verify', 'lab:status', 'lab:doctor'];
      const missing = required.filter((name) => !scripts[name]);
      if (missing.length === 0) {
        add('ok', 'root package.json has all lab:* scripts');
      } else {
        add('warn', `root package.json is missing scripts: ${missing.join(', ')}`);
      }
    } catch (error) {
      add('fail', `package.json cannot be parsed: ${error.message}`);
    }
  } else {
    add('warn', 'root package.json is missing');
  }

  const progressFile = path.join(root, 'data', 'progress.json');
  if (!fs.existsSync(progressFile)) {
    add('warn', 'data/progress.json does not exist yet');
  } else {
    try {
      readProgress(root);
      add('ok', 'progress data is readable');
    } catch (error) {
      add('fail', error.message);
    }
  }

  let packs = [];
  let errors = [];
  try {
    ({ packs, errors } = loadAllDomainPacks(root));
  } catch (error) {
    add('fail', `domain discovery failed: ${error.message}`);
  }

  if (packs.length === 0) {
    add('warn', 'no valid domain packs found under domains/');
  }
  for (const pack of packs) {
    add('ok', `domain ${pack.id}: ${pack.coreExercises.length} core exercise(s), ${pack.extensionExercises.length} extension exercise(s)`);
    const practiceDir = path.join(pack.dirPath, 'practice');
    if (!hasDir(practiceDir)) {
      add('fail', `domain ${pack.id} has no practice/ directory`);
    }
    for (const exercise of pack.allExercises) {
      const relativePractice = exercise.language
        ? path.join(exercise.language, exercise.id)
        : exercise.id;
      if (!hasDir(path.join(practiceDir, relativePractice))) {
        add('warn', `domain ${pack.id}: practice/${relativePractice.replaceAll('\\', '/')}/ is missing`);
      }
    }
  }
  for (const error of errors) {
    add('fail', `domain ${error.dirName}: ${error.message}`);
  }

  const adapters = new Set();
  for (const pack of packs) {
    if (pack.meta?.toolchain) {
      adapters.add(pack.meta.toolchain);
    }
    for (const exercise of pack.allExercises) {
      if (exercise.adapter) {
        adapters.add(exercise.adapter);
      }
    }
  }
  for (const adapter of adapters) {
    const adapterDir = path.join(root, 'platform', 'adapters', adapter);
    const verifyFile = path.join(adapterDir, 'verify.mjs');
    const readme = path.join(adapterDir, 'README.md');
    if (!hasFile(verifyFile)) {
      add('fail', `adapter ${adapter} is missing verify.mjs`);
    } else if (!hasFile(readme)) {
      add('warn', `adapter ${adapter} is missing README.md`);
    } else {
      add('ok', `adapter ${adapter} present`);
    }
  }

  if (adapters.has('rust-cargo')) {
    if (commandAvailable('cargo', ['--version'])) {
      add('ok', 'cargo is available');
    } else {
      add('fail', 'cargo is not available on PATH (needed by rust-cargo)');
    }
  }
  if (adapters.has('java-javac')) {
    if (commandAvailable('javac', ['-version'])) {
      add('ok', 'javac is available');
    } else {
      add('fail', 'javac is not available on PATH (needed by java-javac)');
    }
    if (commandAvailable('java', ['-version'])) {
      add('ok', 'java is available');
    } else {
      add('fail', 'java is not available on PATH (needed by java-javac)');
    }
  }

  const failed = entries.some((entry) => entry.level === 'fail');
  return { ok: !failed, entries };
}
