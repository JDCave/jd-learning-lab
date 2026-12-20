import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PACKAGE_NAME_RE = /^[a-z][a-z0-9-]*$/;
const TEST_RESULT_RE = /test result: (?:ok|FAILED)\. (\d+) passed; (\d+) failed; (\d+) ignored; (\d+) measured; (\d+) filtered out;/g;
const TIMEOUT_MS = 180_000;
const OUTPUT_LIMIT = 2_000_000;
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

function appendLimited(current, chunk) {
  const next = current + chunk.toString();
  return next.length > OUTPUT_LIMIT ? next.slice(-OUTPUT_LIMIT) : next;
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

function runCargoTest(sandbox) {
  return new Promise((resolve, reject) => {
    const child = spawn('cargo', ['test', '--offline', '--color', 'never'], {
      cwd: sandbox,
      env: { ...process.env, CARGO_TERM_COLOR: 'never' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    const finish = (value) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk) => {
      stdout = appendLimited(stdout, chunk);
    });
    child.stderr.on('data', (chunk) => {
      stderr = appendLimited(stderr, chunk);
    });
    child.on('error', (error) => {
      finish({ error, timedOut, stdout, stderr, code: null });
    });
    child.on('close', (code, signal) => {
      finish({ code, signal, timedOut, stdout, stderr });
    });
  });
}

function resolveInside(rootDir, relativePath) {
  const root = path.resolve(rootDir);
  const candidate = path.resolve(root, relativePath);
  if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Path escapes its allowed directory: ${relativePath}`);
  }
  return candidate;
}

export async function verifyLearner({ practiceDir, exercise }) {
  const exerciseId = exercise?.id;
  if (typeof exerciseId !== 'string' || !PACKAGE_NAME_RE.test(exerciseId)) {
    return { passed: false, detail: `Invalid Cargo exercise id: ${exerciseId}` };
  }

  const practiceCrateDir = path.join(practiceDir, exerciseId);
  if (!isDir(practiceCrateDir)) {
    return { passed: false, detail: `Missing learner practice directory: ${practiceCrateDir}` };
  }

  const graderDir = path.join(exercise.dirPath, 'grader');
  if (!isDir(graderDir)) {
    return { passed: false, detail: `Missing trusted grader directory: ${graderDir}` };
  }

  const editablePaths = Array.isArray(exercise.editablePaths) && exercise.editablePaths.length > 0
    ? exercise.editablePaths
    : ['src'];
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), `learning-lab-${exerciseId}-`));

  try {
    for (const relativePath of editablePaths) {
      if (typeof relativePath !== 'string' || !relativePath.trim()) {
        return { passed: false, detail: 'Exercise meta contains an invalid editablePaths entry' };
      }
      const source = resolveInside(practiceCrateDir, relativePath);
      const destination = resolveInside(sandbox, relativePath);
      if (!fs.existsSync(source)) {
        return { passed: false, detail: `Learner source not found: ${relativePath}` };
      }
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      if (fs.existsSync(destination)) {
        throw new Error(`Copy conflict in verification sandbox: ${relativePath}`);
      }
      fs.cpSync(source, destination, { recursive: true, force: false, errorOnExist: true });
    }

    copyTreeContents(graderDir, sandbox);
    fs.writeFileSync(
      path.join(sandbox, 'Cargo.toml'),
      [
        '[package]',
        `name = ${JSON.stringify(exerciseId)}`,
        'version = "0.0.0"',
        'edition = "2021"',
        'publish = false',
        '',
      ].join('\n'),
      'utf8',
    );

    const run = await runCargoTest(sandbox);
    if (run.error) {
      throw new Error(`Failed to run cargo: ${run.error.message}`);
    }

    const stats = parseTestStats(run.stdout);
    const passed = !run.timedOut && run.code === 0 && stats.failed === 0 && stats.passed > 0;
    let detail = `exit=${run.code ?? 'null'}, passed=${stats.passed}, failed=${stats.failed}`;
    if (run.timedOut) {
      detail += `, timed out after ${TIMEOUT_MS} ms`;
    }
    if (!passed) {
      const output = [run.stdout, run.stderr].filter(Boolean).join('\n').trim();
      detail += `\n${tail(output, DETAIL_LIMIT)}`;
    }

    return { passed, detail };
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}
