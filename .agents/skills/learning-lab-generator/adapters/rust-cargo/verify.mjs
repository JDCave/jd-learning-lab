import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const PACKAGE_NAME_RE = /^[a-z][a-z0-9-]*$/;
const TEST_RESULT_RE = /test result: (?:ok|FAILED)\. (\d+) passed; (\d+) failed; (\d+) ignored; (\d+) measured; (\d+) filtered out;/g;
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

function hasTestFile(dir) {
  if (!isDir(dir)) {
    return false;
  }
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const target = path.join(dir, entry.name);
      if (entry.isFile() && entry.name.endsWith('.rs')) {
        return true;
      }
      if (entry.isDirectory() && hasTestFile(target)) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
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

function parseTestStats(stdout) {
  let passed = 0;
  let failed = 0;
  for (const match of stdout.matchAll(TEST_RESULT_RE)) {
    passed += Number(match[1]);
    failed += Number(match[2]);
  }
  return { passed, failed };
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
  if (isFile(path.join(profileDir, 'Cargo.toml'))) {
    throw new Error(`${profileName}/ must not contain Cargo.toml; the adapter generates the manifest`);
  }
  const hasLib = isFile(path.join(profileDir, 'src', 'lib.rs'));
  const hasMain = isFile(path.join(profileDir, 'src', 'main.rs'));
  if (!hasLib && !hasMain) {
    throw new Error(`${profileName}/ must contain src/lib.rs or src/main.rs`);
  }
}

function requireGrader(graderDir) {
  if (!isDir(graderDir)) {
    throw new Error('Missing grader/ directory');
  }
  if (isFile(path.join(graderDir, 'Cargo.toml'))) {
    throw new Error('grader/ must not contain Cargo.toml; the adapter generates the manifest');
  }
  if (!hasTestFile(path.join(graderDir, 'tests'))) {
    throw new Error('grader/tests/ must contain at least one Rust test file');
  }
}

function runProfile(exerciseDir, profileName, graderDir, packageName) {
  const profileDir = path.join(exerciseDir, profileName);
  requireProfile(profileDir, profileName);

  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), `lab-skill-${profileName}-`));
  try {
    copyTreeContents(profileDir, sandbox);
    copyTreeContents(graderDir, sandbox);

    const manifest = [
      '[package]',
      `name = ${JSON.stringify(packageName)}`,
      'version = "0.0.0"',
      'edition = "2021"',
      'publish = false',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(sandbox, 'Cargo.toml'), manifest, 'utf8');

    const run = spawnSync('cargo', ['test', '--offline', '--color', 'never'], {
      cwd: sandbox,
      encoding: 'utf8',
      timeout: TIMEOUT_MS,
      maxBuffer: 20 * 1024 * 1024,
      env: { ...process.env, CARGO_TERM_COLOR: 'never' },
    });

    const stdout = run.stdout ?? '';
    const stderr = run.stderr ?? '';
    const output = [stdout, stderr].filter(Boolean).join('\n').trim();

    if (run.error) {
      if (run.error.code === 'ETIMEDOUT') {
        return {
          passed: false,
          exitCode: null,
          testsPassed: 0,
          testsFailed: 0,
          output,
          error: `cargo test timed out after ${TIMEOUT_MS} ms`,
        };
      }
      throw new Error(`Failed to run cargo: ${run.error.message}`);
    }

    const stats = parseTestStats(stdout);
    return {
      passed: run.status === 0 && stats.failed === 0 && stats.passed > 0,
      exitCode: run.status,
      testsPassed: stats.passed,
      testsFailed: stats.failed,
      output,
    };
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}

export async function verifyExercise({ exerciseDir, meta }) {
  const packageName = meta?.id;
  if (typeof packageName !== 'string' || !PACKAGE_NAME_RE.test(packageName)) {
    throw new Error(`Exercise id is not a valid Cargo package name: ${packageName}`);
  }

  const graderDir = path.join(exerciseDir, 'grader');
  requireGrader(graderDir);

  const solution = runProfile(exerciseDir, 'solution', graderDir, packageName);
  const starter = runProfile(exerciseDir, 'starter', graderDir, packageName);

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
