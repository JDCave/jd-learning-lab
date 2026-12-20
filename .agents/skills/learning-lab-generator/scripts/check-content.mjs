#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ADAPTERS_DIR = path.join(SKILL_ROOT, 'adapters');

const USAGE = `Usage: node check-content.mjs <domain-dir> [--no-extension | --require-extension]

Read-only validation of a domain pack (schemaVersion 1):
  --no-extension       validate core content and require that no extension pack exists (core20 phase)
  --require-extension  require extension packs and coverage of all delayed concepts in methodology.json
  With no mode flag, validate whatever content currently exists.

Structural validation also requires at least one guide chapter theory.md to contain
both literal tier labels "20%" and "80%".

This script validates structure only and never runs reference-solution tests.
Use verify-content.mjs to run reference-solution tests and starter checks.`;

const rawArgs = process.argv.slice(2);

if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}

const allowedFlags = new Set(['--no-extension', '--require-extension']);
const flags = rawArgs.filter((arg) => arg.startsWith('--'));
const positional = rawArgs.filter((arg) => !arg.startsWith('--'));

if (positional.length !== 1) {
  console.error(USAGE);
  process.exit(2);
}

for (const flag of flags) {
  if (!allowedFlags.has(flag)) {
    console.error(`Unknown argument: ${flag}`);
    console.error(USAGE);
    process.exit(2);
  }
}

if (flags.includes('--no-extension') && flags.includes('--require-extension')) {
  console.error('--no-extension and --require-extension cannot be used together');
  process.exit(2);
}

const forbidExtension = flags.includes('--no-extension');
const requireExtension = flags.includes('--require-extension');
const domainDir = path.resolve(positional[0]);

const errors = [];
const warnings = [];

const rel = (target) => path.relative(domainDir, target) || '.';
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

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

function readJson(file, label) {
  if (!isFile(file)) {
    fail(`${label} does not exist: ${rel(file)}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    fail(`${label} is not valid JSON (${rel(file)}): ${error.message}`);
    return null;
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function adapterExists(adapterId) {
  return isNonEmptyString(adapterId) &&
    /^[a-z0-9][a-z0-9-]*$/.test(adapterId) &&
    isDir(path.join(ADAPTERS_DIR, adapterId)) &&
    isFile(path.join(ADAPTERS_DIR, adapterId, 'README.md')) &&
    isFile(path.join(ADAPTERS_DIR, adapterId, 'verify.mjs'));
}

function checkSchemaVersion(value, context) {
  if (value?.schemaVersion !== 1) {
    fail(`${context}.schemaVersion must be 1`);
  }
}

function requireText(value, key, context) {
  if (!isNonEmptyString(value?.[key])) {
    fail(`${context}.${key} must be a non-empty string`);
  }
}

function checkNumber(value, key, context, { min = 0, max = Number.POSITIVE_INFINITY, integer = false } = {}) {
  const number = value?.[key];
  const valid = typeof number === 'number' && Number.isFinite(number) && number >= min && number <= max &&
    (!integer || Number.isInteger(number));
  if (!valid) {
    const range = `${min}..${max === Number.POSITIVE_INFINITY ? 'infinity' : max}`;
    fail(`${context}.${key} must be a ${integer ? 'integer' : 'number'} in ${range}`);
  }
}

function checkStringArray(value, key, context, { min = 0 } = {}) {
  const array = value?.[key];
  if (!Array.isArray(array)) {
    fail(`${context}.${key} must be an array of strings`);
    return [];
  }
  if (array.length < min) {
    fail(`${context}.${key} must contain at least ${min} item(s)`);
  }
  array.forEach((entry, index) => {
    if (!isNonEmptyString(entry)) {
      fail(`${context}.${key}[${index}] must be a non-empty string`);
    }
  });
  return array;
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
      if (!/^[a-z][a-z0-9-]*$/.test(entryName)) {
        fail(`Invalid language directory name: ${entryName}`);
      }
      for (const childName of childDirs(entryDir)) {
        discovered.push({ name: childName, dir: path.join(entryDir, childName), language: entryName });
      }
      continue;
    }
    discovered.push({ name: entryName, dir: entryDir, language: null });
  }
  return discovered;
}

function hasAnyFile(dir) {
  if (!isDir(dir)) {
    return false;
  }
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile()) {
        return true;
      }
      if (entry.isDirectory() && hasAnyFile(path.join(dir, entry.name))) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

if (!isDir(domainDir)) {
  console.error(`Domain directory does not exist: ${domainDir}`);
  process.exit(2);
}

const domain = readJson(path.join(domainDir, 'domain.json'), 'domain.json');
if (domain) {
  checkSchemaVersion(domain, 'domain.json');
  for (const field of ['id', 'title', 'description', 'language', 'toolchain']) {
    requireText(domain, field, 'domain.json');
  }
  checkNumber(domain, 'order', 'domain.json', { min: 0 });
  if (isNonEmptyString(domain.id) && domain.id !== path.basename(domainDir)) {
    fail(`domain.json.id must equal the domain directory name ${path.basename(domainDir)}`);
  }
  if (isNonEmptyString(domain.toolchain) && !adapterExists(domain.toolchain)) {
    fail(`domain.json.toolchain does not match an adapter under this Skill's adapters/ directory: ${domain.toolchain}`);
  }
}

if (!isFile(path.join(domainDir, 'prompt.txt'))) {
  fail('Missing prompt.txt (the source of the domain four-prompt method)');
}
if (!isDir(path.join(domainDir, 'practice'))) {
  fail('Missing practice/ directory (the IDE workspace)');
}

const methodology = readJson(path.join(domainDir, 'methodology.json'), 'methodology.json');
const coreConceptIds = new Set();
const delayedConceptIds = new Set();
let weeklyMvpChapterId = null;

if (methodology) {
  checkSchemaVersion(methodology, 'methodology.json');

  if (methodology.sourcePrompt !== undefined) {
    if (!isNonEmptyString(methodology.sourcePrompt)) {
      fail('methodology.json.sourcePrompt must be a non-empty string');
    } else if (!isFile(path.resolve(domainDir, methodology.sourcePrompt))) {
      fail(`methodology.json.sourcePrompt points to a missing file: ${methodology.sourcePrompt}`);
    }
  }

  if (!Array.isArray(methodology.coreConcepts)) {
    fail('methodology.json.coreConcepts must be an array');
  } else {
    if (methodology.coreConcepts.length < 3 || methodology.coreConcepts.length > 5) {
      fail('methodology.json.coreConcepts must contain 3-5 core concepts');
    }
    methodology.coreConcepts.forEach((concept, index) => {
      const context = `methodology.json.coreConcepts[${index}]`;
      if (!concept || typeof concept !== 'object' || Array.isArray(concept)) {
        fail(`${context} must be an object`);
        return;
      }
      for (const field of ['id', 'title', 'whyImportant', 'coverageRationale', 'analogy']) {
        requireText(concept, field, context);
      }
      checkStringArray(concept, 'scenarios', context, { min: 1 });
      if (isNonEmptyString(concept.id)) {
        if (coreConceptIds.has(concept.id)) {
          fail(`Duplicate core concept id: ${concept.id}`);
        } else {
          coreConceptIds.add(concept.id);
        }
      }
    });
  }

  if (!Array.isArray(methodology.excludedNaturalItems)) {
    fail('methodology.json.excludedNaturalItems must be an array');
  } else {
    methodology.excludedNaturalItems.forEach((item, index) => {
      const context = `methodology.json.excludedNaturalItems[${index}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        fail(`${context} must be an object`);
        return;
      }
      requireText(item, 'item', context);
      requireText(item, 'whereEncountered', context);
    });
  }

  if (!Array.isArray(methodology.delayedConcepts)) {
    fail('methodology.json.delayedConcepts must be an array');
  } else {
    if (methodology.delayedConcepts.length !== 3) {
      fail('methodology.json.delayedConcepts must contain exactly 3 entries');
    }
    methodology.delayedConcepts.forEach((concept, index) => {
      const context = `methodology.json.delayedConcepts[${index}]`;
      if (!concept || typeof concept !== 'object' || Array.isArray(concept)) {
        fail(`${context} must be an object`);
        return;
      }
      for (const field of ['id', 'title', 'whyDelayable', 'impactIfSkipped']) {
        requireText(concept, field, context);
      }
      if (isNonEmptyString(concept.id)) {
        if (delayedConceptIds.has(concept.id)) {
          fail(`Duplicate delayed concept id: ${concept.id}`);
        } else {
          delayedConceptIds.add(concept.id);
        }
      }
    });
  }

  for (const id of coreConceptIds) {
    if (delayedConceptIds.has(id)) {
      fail(`Core and delayed concept ids overlap: ${id}`);
    }
  }

  if (!methodology.weeklyMvp || typeof methodology.weeklyMvp !== 'object' || Array.isArray(methodology.weeklyMvp)) {
    fail('methodology.json.weeklyMvp must be an object');
  } else {
    const context = 'methodology.json.weeklyMvp';
    requireText(methodology.weeklyMvp, 'title', context);
    requireText(methodology.weeklyMvp, 'goal', context);
    requireText(methodology.weeklyMvp, 'chapterId', context);
    checkNumber(methodology.weeklyMvp, 'estimatedDays', context, { min: 1, max: 7, integer: true });
    if (isNonEmptyString(methodology.weeklyMvp.chapterId)) {
      weeklyMvpChapterId = methodology.weeklyMvp.chapterId;
    }
  }

  if (!methodology.mentalModel || typeof methodology.mentalModel !== 'object' || Array.isArray(methodology.mentalModel)) {
    fail('methodology.json.mentalModel must be an object');
  } else {
    const context = 'methodology.json.mentalModel';
    for (const field of ['title', 'statement', 'explanation', 'expertVsNovice']) {
      requireText(methodology.mentalModel, field, context);
    }
  }
}

const chapterDirs = childDirs(path.join(domainDir, 'chapters'));
if (!isDir(path.join(domainDir, 'chapters'))) {
  fail('Missing chapters/ directory');
} else if (chapterDirs.length === 0) {
  fail('chapters/ must contain at least one chapter');
}

const validKinds = new Set(['guide', 'concept', 'mvp', 'review']);
const chapterKinds = new Map();
const chapterExerciseConcepts = new Map();
const coveredByConceptChapters = new Set();
const coveredByCoreExercises = new Set();
const exerciseIds = new Set();
const packIds = new Set();
const delayedCovered = new Set();
let totalExercises = 0;
let packCount = 0;
let guideChapters = 0;
let conceptChapters = 0;
let mvpChapters = 0;
const guideTheoryTexts = [];

function scanExercises(exercisesDir, expectedStage, parentKind, context) {
  const result = { count: 0, concepts: new Set() };
  if (!isDir(exercisesDir)) {
    return result;
  }

  for (const exerciseEntry of discoverExerciseDirs(exercisesDir)) {
    const exerciseName = exerciseEntry.name;
    result.count += 1;
    const exerciseDir = exerciseEntry.dir;
    const exerciseContext = exerciseEntry.language
      ? `${context}/exercises/${exerciseEntry.language}/${exerciseName}`
      : `${context}/exercises/${exerciseName}`;

    if (exerciseIds.has(exerciseName)) {
      fail(`Duplicate exercise id: ${exerciseName}`);
    } else {
      exerciseIds.add(exerciseName);
    }

    const meta = readJson(path.join(exerciseDir, 'meta.json'), `${exerciseContext}/meta.json`);
    if (meta) {
      checkSchemaVersion(meta, `${exerciseContext}/meta.json`);
      requireText(meta, 'id', exerciseContext);
      requireText(meta, 'title', exerciseContext);
      requireText(meta, 'adapter', exerciseContext);
      if (meta.language !== undefined && (!isNonEmptyString(meta.language) || !/^[a-z][a-z0-9-]*$/.test(meta.language))) {
        fail(`${exerciseContext}.language must be a lowercase language identifier`);
      }
      if (exerciseEntry.language && meta.language !== exerciseEntry.language) {
        fail(`${exerciseContext}.language must equal the containing language directory ${exerciseEntry.language}`);
      }
      if (isNonEmptyString(meta.adapter) && !adapterExists(meta.adapter)) {
        fail(`${exerciseContext}.adapter does not match an adapter under this Skill's adapters/ directory: ${meta.adapter}`);
      }
      if (isNonEmptyString(meta.id) && meta.id !== exerciseName) {
        fail(`${exerciseContext}.id must equal the exercise directory name ${exerciseName}`);
      }
      if (meta.stage !== expectedStage) {
        fail(`${exerciseContext}.stage must be ${expectedStage}`);
      }
      checkNumber(meta, 'estimatedMinutes', exerciseContext, { min: 1 });
      const concepts = checkStringArray(meta, 'concepts', exerciseContext, { min: 0 });
      checkStringArray(meta, 'editablePaths', exerciseContext, { min: 1 });

      if (expectedStage === 'core') {
        const mustHaveConcepts = parentKind === 'concept' || parentKind === 'mvp';
        if (mustHaveConcepts && concepts.length === 0) {
          fail(`${exerciseContext}.concepts cannot be empty`);
        }
        for (const [index, conceptId] of concepts.entries()) {
          if (!coreConceptIds.has(conceptId)) {
            fail(`${exerciseContext}.concepts[${index}] is not a valid core concept id: ${conceptId}`);
          } else {
            result.concepts.add(conceptId);
          }
        }
      } else {
        if (concepts.length === 0) {
          fail(`${exerciseContext}.concepts cannot be empty`);
        }
        for (const conceptId of concepts) {
          if (isNonEmptyString(conceptId)) {
            result.concepts.add(conceptId);
          }
        }
      }
    }

    if (!isFile(path.join(exerciseDir, 'README.md'))) {
      fail(`${exerciseContext} is missing README.md`);
    }
    const starterDir = path.join(exerciseDir, 'starter');
    if (!isDir(starterDir) || !hasAnyFile(starterDir)) {
      fail(`${exerciseContext} is missing a non-empty starter/ directory`);
    }
    const graderDir = path.join(exerciseDir, 'grader');
    if (!isDir(graderDir) || !hasAnyFile(graderDir)) {
      fail(`${exerciseContext} is missing a non-empty grader/ directory`);
    }
    const solutionDir = path.join(exerciseDir, 'solution');
    if (!isDir(solutionDir) || !hasAnyFile(solutionDir)) {
      fail(`${exerciseContext} is missing a non-empty solution/ directory`);
    }
  }

  return result;
}

for (const chapterName of chapterDirs) {
  const chapterDir = path.join(domainDir, 'chapters', chapterName);
  const context = `chapters/${chapterName}`;
  const chapter = readJson(path.join(chapterDir, 'chapter.json'), `${context}/chapter.json`);
  if (!chapter) {
    continue;
  }

  checkSchemaVersion(chapter, `${context}/chapter.json`);
  requireText(chapter, 'id', context);
  requireText(chapter, 'title', context);
  requireText(chapter, 'kind', context);
  if (isNonEmptyString(chapter.id) && chapter.id !== chapterName) {
    fail(`${context}.id must equal the chapter directory name ${chapterName}`);
  }
  checkNumber(chapter, 'order', context, { min: 0 });
  checkNumber(chapter, 'estimatedMinutes', context, { min: 1 });

  if (chapter.stage !== 'core') {
    fail(`${context}.stage must be core; extension content is allowed only under extensions/ in an existing chapter`);
  }
  if (!validKinds.has(chapter.kind)) {
    fail(`${context}.kind must be one of guide, concept, mvp, review`);
  }

  const chapterCoreIds = checkStringArray(chapter, 'coreConceptIds', context, { min: 0 });
  for (const conceptId of chapterCoreIds) {
    if (!coreConceptIds.has(conceptId)) {
      fail(`${context}.coreConceptIds contains an unknown core concept id: ${conceptId}`);
    }
  }

  if (chapter.kind === 'concept') {
    conceptChapters += 1;
    if (chapterCoreIds.length === 0) {
      fail(`${context}.coreConceptIds cannot be empty (concept chapter)`);
    }
    for (const conceptId of chapterCoreIds) {
      if (coreConceptIds.has(conceptId)) {
        coveredByConceptChapters.add(conceptId);
      }
    }
  } else if (chapter.kind === 'guide') {
    guideChapters += 1;
  } else if (chapter.kind === 'mvp') {
    mvpChapters += 1;
  }

  const theoryFile = path.join(chapterDir, 'theory.md');
  if (!isFile(theoryFile)) {
    fail(`${context} is missing theory.md`);
  } else if (chapter.kind === 'guide') {
    try {
      guideTheoryTexts.push(fs.readFileSync(theoryFile, 'utf8'));
    } catch (error) {
      fail(`${context} theory.md could not be read: ${error.message}`);
    }
  }

  const exercises = scanExercises(
    path.join(chapterDir, 'exercises'),
    'core',
    chapter.kind,
    context,
  );
  totalExercises += exercises.count;
  chapterKinds.set(chapterName, chapter.kind);
  chapterExerciseConcepts.set(chapterName, exercises.concepts);
  for (const conceptId of exercises.concepts) {
    coveredByCoreExercises.add(conceptId);
  }

  if ((chapter.kind === 'concept' || chapter.kind === 'mvp') && exercises.count === 0) {
    fail(`${context} is a ${chapter.kind} chapter and needs at least one exercise`);
  }

  const extensionsDir = path.join(chapterDir, 'extensions');
  if (!isDir(extensionsDir)) {
    continue;
  }

  for (const packName of childDirs(extensionsDir)) {
    const packDir = path.join(extensionsDir, packName);
    const packContext = `${context}/extensions/${packName}`;
    packCount += 1;

    if (packIds.has(packName)) {
      fail(`Duplicate extension pack id: ${packName}`);
    } else {
      packIds.add(packName);
    }

    const pack = readJson(path.join(packDir, 'pack.json'), `${packContext}/pack.json`);
    if (!pack) {
      continue;
    }

    checkSchemaVersion(pack, `${packContext}/pack.json`);
    requireText(pack, 'id', packContext);
    requireText(pack, 'title', packContext);
    requireText(pack, 'chapterId', packContext);
    if (isNonEmptyString(pack.id) && pack.id !== packName) {
      fail(`${packContext}.id must equal the extension pack directory name ${packName}`);
    }
    if (pack.stage !== 'extension') {
      fail(`${packContext}.stage must be extension`);
    }
    if (isNonEmptyString(pack.chapterId) && pack.chapterId !== chapterName) {
      fail(`${packContext}.chapterId must equal the containing chapter id ${chapterName}`);
    }
    checkNumber(pack, 'estimatedMinutes', packContext, { min: 1 });

    const delayedIds = checkStringArray(pack, 'delayedConceptIds', packContext, { min: 0 });
    for (const delayedId of delayedIds) {
      if (!delayedConceptIds.has(delayedId)) {
        fail(`${packContext}.delayedConceptIds contains an unknown delayed concept id: ${delayedId}`);
      } else {
        delayedCovered.add(delayedId);
      }
    }
    checkStringArray(pack, 'topics', packContext, { min: 1 });

    if (!isFile(path.join(packDir, 'theory.md'))) {
      fail(`${packContext} is missing theory.md`);
    }

    const packExercises = scanExercises(
      path.join(packDir, 'exercises'),
      'extension',
      'extension',
      packContext,
    );
    totalExercises += packExercises.count;
    if (packExercises.count === 0) {
      fail(`${packContext} needs at least one extension exercise`);
    }
  }
}

if (guideChapters === 0) {
  fail('Core content needs at least one guide chapter');
}
if (conceptChapters === 0) {
  fail('Core content needs at least one concept chapter');
}
if (mvpChapters === 0) {
  fail('Core content needs at least one mvp chapter');
}
if (!guideTheoryTexts.some((text) => text.includes('20%') && text.includes('80%'))) {
  fail('At least one guide chapter theory.md must contain the visible tier labels "20%" and "80%"');
}

for (const conceptId of coreConceptIds) {
  if (!coveredByConceptChapters.has(conceptId)) {
    fail(`Core concept ${conceptId} is not mapped to any concept chapter`);
  }
  if (!coveredByCoreExercises.has(conceptId)) {
    fail(`Core concept ${conceptId} is not covered by any core exercise`);
  }
}

if (weeklyMvpChapterId) {
  const mvpKind = chapterKinds.get(weeklyMvpChapterId);
  if (!mvpKind) {
    fail(`methodology.json.weeklyMvp.chapterId refers to a missing chapter: ${weeklyMvpChapterId}`);
  } else if (mvpKind !== 'mvp') {
    fail(`methodology.json.weeklyMvp.chapterId must refer to a chapter with kind mvp: ${weeklyMvpChapterId}`);
  } else {
    const exerciseConcepts = chapterExerciseConcepts.get(weeklyMvpChapterId) ?? new Set();
    for (const conceptId of coreConceptIds) {
      if (!exerciseConcepts.has(conceptId)) {
        fail(`Weekly MVP exercises do not cover core concept ${conceptId}`);
      }
    }
  }
}

if (packCount > 0) {
  for (const delayedId of delayedConceptIds) {
    if (!delayedCovered.has(delayedId)) {
      fail(`Extension content does not cover delayed concept ${delayedId}`);
    }
  }
}

if (requireExtension && packCount === 0) {
  fail('--require-extension: no extension content found');
}
if (forbidExtension && packCount > 0) {
  fail('--no-extension: extension content found; the core phase must not create extensions/');
}

const domainLabel = isNonEmptyString(domain?.id) ? domain.id : path.basename(domainDir);

for (const message of warnings) {
  console.warn(`[warn] ${message}`);
}
for (const message of errors) {
  console.error(`[error] ${message}`);
}

console.log(
  `[${domainLabel}] coreConcepts=${coreConceptIds.size} delayedConcepts=${delayedConceptIds.size} ` +
  `chapters=${chapterDirs.length} exercises=${totalExercises} extensionPacks=${packCount}`,
);

if (errors.length > 0) {
  console.error(`FAILED: ${errors.length} error(s), ${warnings.length} warning(s)`);
  process.exit(1);
}

console.log(`OK: ${warnings.length} warning(s)`);
