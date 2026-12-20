import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const EXERCISE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const SUMMARY_RE = /SUMMARY passed=(\d+) failed=(\d+)/g;
const TIMEOUT_MS = 180_000;
const MAX_OUTPUT = 6000;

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

function copyTreeContents(srcDir, destDir) {
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const from = path.join(srcDir, entry.name);
    const to = path.join(destDir, entry.name);
    if (fs.existsSync(to)) {
      throw new Error(`Copy conflict in verification sandbox: ${entry.name}`);
    }
    fs.cpSync(from, to, { recursive: true, force: false, errorOnExist: true });
  }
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

function requireProfile(profileDir, profileName) {
  if (!isDir(profileDir)) {
    throw new Error(`Missing ${profileName}/ directory`);
  }
  const srcDir = path.join(profileDir, 'src');
  if (!isDir(srcDir) || listJavaFiles(srcDir).length === 0) {
    throw new Error(`${profileName}/src/ must contain at least one Java source file`);
  }
}

function requireGrader(graderDir) {
  if (!isDir(graderDir)) {
    throw new Error('Missing grader/ directory');
  }
  const testMain = path.join(graderDir, 'tests', 'TestMain.java');
  if (!isFile(testMain)) {
    throw new Error('grader/tests/TestMain.java is required');
  }
}

function runProfile(exerciseDir, profileName, graderDir, exerciseId) {
  const profileDir = path.join(exerciseDir, profileName);
  requireProfile(profileDir, profileName);

  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), `lab-java-${profileName}-${exerciseId}-`));
  try {
    copyTreeContents(profileDir, sandbox);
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
        throw new Error('javac is not available on PATH; the java-javac adapter requires a JDK');
      }
      if (compile.error.code === 'ETIMEDOUT') {
        return {
          passed: false,
          exitCode: null,
          testsPassed: 0,
          testsFailed: 0,
          output: '',
          error: `javac timed out after ${TIMEOUT_MS} ms`,
        };
      }
      throw new Error(`Failed to run javac: ${compile.error.message}`);
    }

    const compileOutput = [compile.stdout ?? '', compile.stderr ?? '']
      .filter((part) => part.trim())
      .join('\n')
      .trim();

    if (compile.status !== 0) {
      return {
        passed: false,
        exitCode: compile.status,
        testsPassed: 0,
        testsFailed: 0,
        output: compileOutput,
        error: 'Compilation failed',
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
        throw new Error('java is not available on PATH; the java-javac adapter requires a JDK');
      }
      if (run.error.code === 'ETIMEDOUT') {
        return {
          passed: false,
          exitCode: null,
          testsPassed: 0,
          testsFailed: 0,
          output: '',
          error: `java timed out after ${TIMEOUT_MS} ms`,
        };
      }
      throw new Error(`Failed to run java: ${run.error.message}`);
    }

    const stdout = run.stdout ?? '';
    const stderr = run.stderr ?? '';
    const output = [compileOutput, stdout, stderr].filter(Boolean).join('\n').trim();
    const summary = parseSummary(stdout);
    const passed = run.status === 0 && summary.found && summary.failed === 0 && summary.passed > 0;

    return {
      passed,
      exitCode: run.status,
      testsPassed: summary.passed,
      testsFailed: summary.failed,
      output,
    };
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}

export async function verifyExercise({ exerciseDir, meta }) {
  const exerciseId = meta?.id;
  if (typeof exerciseId !== 'string' || !EXERCISE_ID_RE.test(exerciseId)) {
    throw new Error(`Exercise id is not valid for java-javac: ${exerciseId}`);
  }

  const graderDir = path.join(exerciseDir, 'grader');
  requireGrader(graderDir);

  const solution = runProfile(exerciseDir, 'solution', graderDir, exerciseId);
  const starter = runProfile(exerciseDir, 'starter', graderDir, exerciseId);

  const solutionPassed = solution.passed;
  const starterFailed = !starter.passed;

  const detailLines = [
    `solution: ${solutionPassed ? 'PASS' : 'FAIL'} (exit=${solution.exitCode}, passed=${solution.testsPassed}, failed=${solution.testsFailed})`,
    `starter: ${starterFailed ? 'FAIL (expected)' : 'PASS (unexpected)'} (exit=${starter.exitCode}, passed=${starter.testsPassed}, failed=${starter.testsFailed})`,
  ];

  if (!solutionPassed) {
    detailLines.push('solution output:', tail(solution.output || solution.error || '', MAX_OUTPUT));
  }
  if (!starterFailed) {
    detailLines.push('starter output:', tail(starter.output || starter.error || '', MAX_OUTPUT));
  }

  return {
    solutionPassed,
    starterFailed,
    detail: detailLines.join('\n'),
  };
}
