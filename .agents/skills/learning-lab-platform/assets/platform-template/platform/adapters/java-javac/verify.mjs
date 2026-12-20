import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXERCISE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const LANGUAGE_RE = /^[a-z][a-z0-9-]*$/;
const SUMMARY_RE = /SUMMARY passed=(\d+) failed=(\d+)/g;
const TIMEOUT_MS = 180_000;
const DETAIL_LIMIT = 6000;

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

function copyTreeContents(sourceDir, destinationDir) {
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const from = path.join(sourceDir, entry.name);
    const to = path.join(destinationDir, entry.name);
    if (fs.existsSync(to)) {
      throw new Error(`Copy conflict in verification sandbox: ${entry.name}`);
    }
    fs.cpSync(from, to, { recursive: true, force: false, errorOnExist: true });
  }
}

function resolveInside(rootDir, relativePath) {
  const root = path.resolve(rootDir);
  const candidate = path.resolve(root, relativePath);
  if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Path escapes its allowed directory: ${relativePath}`);
  }
  return candidate;
}

function listJavaFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isFile() && entry.name.endsWith('.java')) {
      files.push(target);
    } else if (entry.isDirectory()) {
      files.push(...listJavaFiles(target));
    }
  }
  return files.sort();
}

function parseSummary(stdout) {
  let passed = 0;
  let failed = 0;
  let found = false;
  for (const match of stdout.matchAll(SUMMARY_RE)) {
    passed += Number(match[1]);
    failed += Number(match[2]);
    found = true;
  }
  return { found, passed, failed };
}

function tail(text, maxLength) {
  if (!text) {
    return '';
  }
  return text.length <= maxLength ? text : text.slice(-maxLength);
}

export async function verifyLearner({ practiceDir, exercise }) {
  const exerciseId = exercise?.id;
  if (typeof exerciseId !== 'string' || !EXERCISE_ID_RE.test(exerciseId)) {
    return { passed: false, detail: `Invalid Java exercise id: ${exerciseId}` };
  }

  const language = typeof exercise?.meta?.language === 'string' && exercise.meta.language.trim()
    ? exercise.meta.language.trim()
    : 'java';
  if (!LANGUAGE_RE.test(language)) {
    return { passed: false, detail: `Invalid language directory: ${language}` };
  }

  const practiceExerciseDir = path.join(practiceDir, language, exerciseId);
  if (!isDir(practiceExerciseDir)) {
    return { passed: false, detail: `Missing learner practice directory: ${practiceExerciseDir}` };
  }

  const graderDir = path.join(exercise.dirPath, 'grader');
  if (!isDir(graderDir)) {
    return { passed: false, detail: `Missing trusted grader directory: ${graderDir}` };
  }
  if (!isFile(path.join(graderDir, 'tests', 'TestMain.java'))) {
    return { passed: false, detail: 'Trusted grader is missing grader/tests/TestMain.java' };
  }

  const editablePaths = Array.isArray(exercise.editablePaths) && exercise.editablePaths.length > 0
    ? exercise.editablePaths
    : ['src'];
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), `learning-lab-java-${exerciseId}-`));

  try {
    for (const relativePath of editablePaths) {
      if (typeof relativePath !== 'string' || !relativePath.trim()) {
        return { passed: false, detail: 'Exercise meta contains an invalid editablePaths entry' };
      }
      const source = resolveInside(practiceExerciseDir, relativePath);
      const destination = resolveInside(sandbox, relativePath);
      if (!fs.existsSync(source)) {
        return { passed: false, detail: `Learner source not found: ${relativePath}` };
      }
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.cpSync(source, destination, { recursive: true, force: false, errorOnExist: true });
    }

    copyTreeContents(graderDir, sandbox);
    const classesDir = path.join(sandbox, 'classes');
    fs.mkdirSync(classesDir, { recursive: true });
    const sources = listJavaFiles(sandbox)
      .filter((file) => !file.startsWith(`${classesDir}${path.sep}`))
      .map((file) => path.relative(sandbox, file));

    const compile = spawnSync(
      'javac',
      ['--release', '17', '-encoding', 'UTF-8', '-d', 'classes', ...sources],
      {
        cwd: sandbox,
        encoding: 'utf8',
        timeout: TIMEOUT_MS,
        maxBuffer: 20 * 1024 * 1024,
      },
    );
    if (compile.error) {
      if (compile.error.code === 'ENOENT') {
        return { passed: false, detail: 'javac is not available on PATH; the java-javac adapter requires a JDK' };
      }
      return { passed: false, detail: `Failed to run javac: ${compile.error.message}` };
    }

    const compileOutput = [compile.stdout ?? '', compile.stderr ?? '']
      .filter((part) => part.trim())
      .join('\n')
      .trim();
    if (compile.status !== 0) {
      return {
        passed: false,
        detail: `javac exited with ${compile.status}\n${tail(compileOutput, DETAIL_LIMIT)}`,
      };
    }

    const run = spawnSync('java', ['-cp', 'classes', 'TestMain'], {
      cwd: sandbox,
      encoding: 'utf8',
      timeout: TIMEOUT_MS,
      maxBuffer: 20 * 1024 * 1024,
    });
    if (run.error) {
      if (run.error.code === 'ENOENT') {
        return { passed: false, detail: 'java is not available on PATH; the java-javac adapter requires a JDK' };
      }
      return { passed: false, detail: `Failed to run java: ${run.error.message}` };
    }

    const stdout = run.stdout ?? '';
    const stderr = run.stderr ?? '';
    const summary = parseSummary(stdout);
    const passed = run.status === 0 && summary.found && summary.failed === 0 && summary.passed > 0;
    let detail = `exit=${run.status}, passed=${summary.passed}, failed=${summary.failed}`;
    if (!passed) {
      const output = [compileOutput, stdout, stderr].filter(Boolean).join('\n').trim();
      detail += `\n${tail(output, DETAIL_LIMIT)}`;
    }
    return { passed, detail };
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}
