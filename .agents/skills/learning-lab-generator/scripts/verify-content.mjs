#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = `Usage: node verify-content.mjs <domain-dir> [--exercise <exercise-id>]

Runs the Skill's toolchain adapters against the exercises in a domain pack:
  - reference solutions must pass trusted tests
  - starter code must fail trusted tests
  - tests must actually run
The script writes only to temporary directories and does not manage learner progress.`;

function isDir(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

function isFile(target) {
  try {
    return fs.statSync(target).isFile();
  } catch {
    return false;
  }
}

function childDirs(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

function isExerciseDir(dir) {
  return isFile(path.join(dir, 'meta.json')) ||
    isDir(path.join(dir, 'starter')) ||
    isDir(path.join(dir, 'grader')) ||
    isDir(path.join(dir, 'solution'));
}

function discoverExerciseDirs(exercisesDir) {
  const discovered = [];
  for (const entryName of childDirs(exercisesDir)) {
    const entryDir = path.join(exercisesDir, entryName);
    if (isExerciseDir(entryDir)) {
      discovered.push({ name: entryName, dir: entryDir, language: null });
      continue;
    }
    const childExercises = childDirs(entryDir).filter((childName) => isExerciseDir(path.join(entryDir, childName)));
    if (childExercises.length > 0) {
      for (const childName of childDirs(entryDir)) {
        discovered.push({ name: childName, dir: path.join(entryDir, childName), language: entryName });
      }
      continue;
    }
    discovered.push({ name: entryName, dir: entryDir, language: null });
  }
  return discovered;
}

function readJson(file) {
  if (!isFile(file)) {
    return { error: `Missing file: ${file}` };
  }
  try {
    return { value: JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) };
  } catch (error) {
    return { error: `Invalid JSON in ${file}: ${error.message}` };
  }
}

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}

let exerciseFilter = null;
const positional = [];

for (let index = 0; index < rawArgs.length; index += 1) {
  const arg = rawArgs[index];
  if (arg === '--exercise') {
    const value = rawArgs[index + 1];
    if (!value || value.startsWith('--')) {
      console.error('--exercise requires an exercise id');
      process.exit(2);
    }
    exerciseFilter = value;
    index += 1;
  } else if (arg.startsWith('--')) {
    console.error(`Unknown argument: ${arg}`);
    console.error(USAGE);
    process.exit(2);
  } else {
    positional.push(arg);
  }
}

if (positional.length !== 1) {
  console.error(USAGE);
  process.exit(2);
}

const domainDir = path.resolve(positional[0]);
if (!isDir(domainDir)) {
  console.error(`Domain directory does not exist: ${domainDir}`);
  process.exit(2);
}

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adaptersDir = path.join(skillRoot, 'adapters');

const exerciseDirs = [];
function addExercises(exercisesDir, context) {
  for (const exerciseEntry of discoverExerciseDirs(exercisesDir)) {
    exerciseDirs.push({
      id: exerciseEntry.name,
      dir: exerciseEntry.dir,
      context: exerciseEntry.language
        ? `${context}/exercises/${exerciseEntry.language}/${exerciseEntry.name}`
        : `${context}/exercises/${exerciseEntry.name}`,
    });
  }
}

const chaptersDir = path.join(domainDir, 'chapters');
if (!isDir(chaptersDir)) {
  console.error(`Missing chapters directory: ${chaptersDir}`);
  process.exit(2);
}

for (const chapterName of childDirs(chaptersDir)) {
  const chapterDir = path.join(chaptersDir, chapterName);
  addExercises(path.join(chapterDir, 'exercises'), chapterName);
  const extensionsDir = path.join(chapterDir, 'extensions');
  for (const packName of childDirs(extensionsDir)) {
    addExercises(path.join(extensionsDir, packName, 'exercises'), `${chapterName}/extensions/${packName}`);
  }
}

if (exerciseDirs.length === 0) {
  console.error('No exercise directories found in the domain pack.');
  process.exit(1);
}

const seenIds = new Set();
for (const exercise of exerciseDirs) {
  if (seenIds.has(exercise.id)) {
    console.error(`Duplicate exercise id: ${exercise.id}`);
    process.exit(1);
  }
  seenIds.add(exercise.id);
}

const selected = exerciseFilter
  ? exerciseDirs.filter((exercise) => exercise.id === exerciseFilter)
  : exerciseDirs;

if (selected.length === 0) {
  console.error(`No exercise matched: ${exerciseFilter}`);
  process.exit(1);
}

const adapterCache = new Map();
const failures = [];
let passedCount = 0;

for (const exercise of selected) {
  const metaResult = readJson(path.join(exercise.dir, 'meta.json'));
  if (metaResult.error) {
    failures.push(`${exercise.context}: ${metaResult.error}`);
    continue;
  }

  const meta = metaResult.value;
  if (meta?.id !== exercise.id) {
    failures.push(`${exercise.context}: meta.json.id must equal the exercise directory name`);
    continue;
  }

  const adapterId = meta.adapter;
  if (typeof adapterId !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(adapterId)) {
    failures.push(`${exercise.context}: invalid adapter id: ${adapterId}`);
    continue;
  }

  const adapterFile = path.join(adaptersDir, adapterId, 'verify.mjs');
  if (!isFile(adapterFile)) {
    failures.push(`${exercise.context}: adapter not found or missing verify.mjs: ${adapterId}`);
    continue;
  }

  let adapter = adapterCache.get(adapterId);
  if (!adapter) {
    try {
      adapter = await import(pathToFileURL(adapterFile).href);
      adapterCache.set(adapterId, adapter);
    } catch (error) {
      failures.push(`${exercise.context}: failed to load adapter ${adapterId}: ${error.message}`);
      continue;
    }
  }

  if (typeof adapter.verifyExercise !== 'function') {
    failures.push(`${exercise.context}: adapter ${adapterId} does not export verifyExercise`);
    continue;
  }

  let result;
  try {
    result = await adapter.verifyExercise({ exerciseDir: exercise.dir, meta });
  } catch (error) {
    failures.push(`${exercise.context}: adapter ${adapterId} error: ${error.message}`);
    continue;
  }

  const solutionPassed = result?.solutionPassed === true;
  const starterFailed = result?.starterFailed === true;

  if (solutionPassed && starterFailed) {
    passedCount += 1;
    console.log(`PASS  ${exercise.id} [${adapterId}]`);
  } else {
    const label = `${exercise.id} [${adapterId}]`;
    if (!solutionPassed && !starterFailed) {
      failures.push(`${label}: reference solution did not pass; starter did not fail as expected`);
    } else if (!solutionPassed) {
      failures.push(`${label}: reference solution did not pass trusted tests`);
    } else {
      failures.push(`${label}: starter passed trusted tests; it must fail`);
    }
    if (typeof result?.detail === 'string' && result.detail.trim()) {
      console.error(`--- ${exercise.id} (${adapterId}) ---`);
      console.error(result.detail.slice(0, 8000));
    }
  }
}

if (failures.length > 0) {
  for (const message of failures) {
    console.error(`[error] ${message}`);
  }
  console.error(`FAILED: ${failures.length} failure(s); ${passedCount} exercise(s) passed`);
  process.exit(1);
}

console.log(`OK: ${passedCount} exercise(s) verified; all reference solutions passed and all starter checks failed as expected.`);
