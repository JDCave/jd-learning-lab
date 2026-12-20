import fs from 'node:fs';
import path from 'node:path';

const DOMAINS_DIRECTORY = 'domains';

function isDir(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`Cannot read ${label} at ${file}: ${error.message}`);
  }
}

function readText(file, label) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${label} at ${file}: ${error.message}`);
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
  return fs.existsSync(path.join(dir, 'meta.json')) ||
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
        throw new Error(`Invalid language directory name: ${entryName}`);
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

function loadExercises(exercisesDir, chapterId, packId) {
  const exercises = [];
  for (const exerciseEntry of discoverExerciseDirs(exercisesDir)) {
    const exerciseName = exerciseEntry.name;
    const exerciseDir = exerciseEntry.dir;
    const meta = readJson(path.join(exerciseDir, 'meta.json'), `${exerciseName}/meta.json`);
    if (meta.id !== exerciseName) {
      throw new Error(`Exercise id "${meta.id}" does not match directory "${exerciseName}"`);
    }
    if (exerciseEntry.language && meta.language !== exerciseEntry.language) {
      throw new Error(`Exercise "${exerciseName}" language "${meta.language}" does not match directory "${exerciseEntry.language}"`);
    }
    if (meta.language !== undefined && (typeof meta.language !== 'string' || !/^[a-z][a-z0-9-]*$/.test(meta.language))) {
      throw new Error(`Exercise "${exerciseName}" has an invalid language: ${meta.language}`);
    }
    const readme = readText(path.join(exerciseDir, 'README.md'), `${exerciseName}/README.md`);
    exercises.push({
      id: exerciseName,
      title: meta.title,
      meta,
      stage: meta.stage,
      concepts: Array.isArray(meta.concepts) ? meta.concepts : [],
      estimatedMinutes: meta.estimatedMinutes,
      adapter: meta.adapter,
      language: exerciseEntry.language ?? meta.language ?? null,
      editablePaths: Array.isArray(meta.editablePaths) ? meta.editablePaths : [],
      chapterId,
      packId,
      dirPath: exerciseDir,
      readme,
    });
  }
  exercises.sort((first, second) => first.id.localeCompare(second.id));
  return exercises;
}

export function loadDomainPack(domainDir) {
  const domainPath = path.resolve(domainDir);
  const dirName = path.basename(domainPath);
  const meta = readJson(path.join(domainPath, 'domain.json'), 'domain.json');
  if (!meta.id || meta.id !== dirName) {
    throw new Error(`domain.json.id "${meta.id}" does not match directory "${dirName}"`);
  }

  const methodology = readJson(path.join(domainPath, 'methodology.json'), 'methodology.json');
  const chaptersDir = path.join(domainPath, 'chapters');
  if (!isDir(chaptersDir)) {
    throw new Error(`Missing chapters directory in ${domainPath}`);
  }

  const chapters = [];
  const extensionPacks = [];
  for (const chapterName of childDirs(chaptersDir)) {
    const chapterDir = path.join(chaptersDir, chapterName);
    const chapterMeta = readJson(path.join(chapterDir, 'chapter.json'), `${chapterName}/chapter.json`);
    if (chapterMeta.id !== chapterName) {
      throw new Error(`Chapter id "${chapterMeta.id}" does not match directory "${chapterName}"`);
    }
    const theory = readText(path.join(chapterDir, 'theory.md'), `${chapterName}/theory.md`);
    const exercises = loadExercises(path.join(chapterDir, 'exercises'), chapterName, null);
    chapters.push({
      id: chapterName,
      title: chapterMeta.title,
      meta: chapterMeta,
      stage: chapterMeta.stage,
      theory,
      dirPath: chapterDir,
      exercises,
    });

    const extensionsDir = path.join(chapterDir, 'extensions');
    for (const packName of childDirs(extensionsDir)) {
      const packDir = path.join(extensionsDir, packName);
      const packMeta = readJson(path.join(packDir, 'pack.json'), `${chapterName}/extensions/${packName}/pack.json`);
      if (packMeta.id !== packName) {
        throw new Error(`Extension pack id "${packMeta.id}" does not match directory "${packName}"`);
      }
      const packTheory = readText(path.join(packDir, 'theory.md'), `${chapterName}/extensions/${packName}/theory.md`);
      extensionPacks.push({
        id: packName,
        chapterId: chapterName,
        title: packMeta.title,
        meta: packMeta,
        stage: 'extension',
        theory: packTheory,
        dirPath: packDir,
        exercises: loadExercises(path.join(packDir, 'exercises'), chapterName, packName),
      });
    }
  }

  chapters.sort((first, second) => {
    const orderDiff = Number(first.meta.order ?? 0) - Number(second.meta.order ?? 0);
    return orderDiff !== 0 ? orderDiff : first.id.localeCompare(second.id);
  });

  const chapterOrder = new Map(chapters.map((chapter, index) => [chapter.id, index]));
  extensionPacks.sort((first, second) => {
    const chapterDiff = (chapterOrder.get(first.chapterId) ?? 0) - (chapterOrder.get(second.chapterId) ?? 0);
    return chapterDiff !== 0 ? chapterDiff : first.id.localeCompare(second.id);
  });

  const coreExercises = [];
  for (const chapter of chapters) {
    for (const exercise of chapter.exercises) {
      if (exercise.stage !== 'extension') {
        coreExercises.push(exercise);
      }
    }
  }
  const extensionExercises = [];
  for (const pack of extensionPacks) {
    for (const exercise of pack.exercises) {
      extensionExercises.push(exercise);
    }
  }
  const allExercises = [...coreExercises, ...extensionExercises];

  return {
    id: meta.id,
    dirName,
    dirPath: domainPath,
    meta,
    methodology,
    chapters,
    extensionPacks,
    coreExercises,
    extensionExercises,
    allExercises,
    exerciseById: new Map(allExercises.map((exercise) => [exercise.id, exercise])),
  };
}

export function findDomainDirectories(root) {
  const directories = [];
  const domainsRoot = path.join(root, DOMAINS_DIRECTORY);
  let entries;
  try {
    entries = fs.readdirSync(domainsRoot, { withFileTypes: true });
  } catch {
    return directories;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) {
      continue;
    }
    const candidate = path.join(domainsRoot, entry.name);
    if (fs.existsSync(path.join(candidate, 'domain.json'))) {
      directories.push(candidate);
    }
  }
  directories.sort();
  return directories;
}

export function loadAllDomainPacks(root) {
  const packs = [];
  const errors = [];
  for (const domainDir of findDomainDirectories(root)) {
    try {
      packs.push(loadDomainPack(domainDir));
    } catch (error) {
      errors.push({ dirName: path.basename(domainDir), dirPath: domainDir, message: error.message });
    }
  }
  packs.sort((first, second) => {
    const orderDiff = Number(first.meta.order ?? 0) - Number(second.meta.order ?? 0);
    return orderDiff !== 0 ? orderDiff : first.id.localeCompare(second.id);
  });
  return { packs, errors };
}

export function findExercise(pack, exerciseId) {
  return pack.exerciseById.get(exerciseId) ?? null;
}

export function findChapter(pack, chapterId) {
  return pack.chapters.find((chapter) => chapter.id === chapterId) ?? null;
}

export function findExtensionPack(pack, packId) {
  return pack.extensionPacks.find((item) => item.id === packId) ?? null;
}

export function getGuideChapter(pack) {
  return pack.chapters.find((chapter) => chapter.meta.kind === 'guide') ?? pack.chapters[0] ?? null;
}
