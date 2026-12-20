#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_ROOT = path.join(SKILL_ROOT, 'assets', 'platform-template');
const TEMPLATE_PLATFORM = path.join(TEMPLATE_ROOT, 'platform');
const TEMPLATE_PACKAGE = path.join(TEMPLATE_ROOT, 'package.json');
const PLATFORM_SCRIPTS = ['lab:start', 'lab:verify', 'lab:status', 'lab:doctor'];

const HELP = `Usage: node scripts/manage.mjs <init|load|update|doctor> [--root <repo-root>]

Modes:
  init    Install the platform template into a repository root.
  load    Validate domain packs under domains/ using the installed platform.
  update  Back up and replace platform files with this Skill's template.
  doctor  Run the installed platform health check.

The repository root defaults to the current working directory.
`;

class CliError extends Error {}

function exists(target) {
  try {
    fs.accessSync(target);
    return true;
  } catch {
    return false;
  }
}

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new CliError(`Cannot read ${label} at ${file}: ${error.message}`);
  }
}

function parseArguments(args) {
  let mode = null;
  let root = process.cwd();
  let help = false;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--help' || argument === '-h') {
      help = true;
      continue;
    }
    if (argument === '--root') {
      const value = args[index + 1];
      if (!value) {
        throw new CliError('Missing value for --root');
      }
      root = value;
      index += 1;
      continue;
    }
    if (argument.startsWith('--root=')) {
      root = argument.slice('--root='.length);
      continue;
    }
    if (argument.startsWith('-')) {
      throw new CliError(`Unknown option: ${argument}`);
    }
    if (mode) {
      throw new CliError(`Unexpected argument: ${argument}`);
    }
    mode = argument;
  }

  return { mode, root: path.resolve(root), help };
}

function requireRoot(root) {
  if (!fs.existsSync(root)) {
    throw new CliError(`Repository root does not exist: ${root}`);
  }
  if (!fs.statSync(root).isDirectory()) {
    throw new CliError(`Repository root is not a directory: ${root}`);
  }
}

function templateScripts() {
  const packageJson = readJson(TEMPLATE_PACKAGE, 'template package.json');
  if (!packageJson.scripts || typeof packageJson.scripts !== 'object') {
    throw new CliError('Template package.json has no scripts object');
  }
  return packageJson.scripts;
}

function templateVersion() {
  const platform = readJson(path.join(TEMPLATE_PLATFORM, 'platform.json'), 'template platform.json');
  return platform.platformVersion ?? 'unknown';
}

function loadRootPackage(root) {
  const file = path.join(root, 'package.json');
  if (!exists(file)) {
    return { file, packageJson: null };
  }
  return { file, packageJson: readJson(file, 'root package.json') };
}

function validateRootPackage(root) {
  const loaded = loadRootPackage(root);
  const scripts = loaded.packageJson?.scripts;
  if (scripts !== undefined && (!scripts || typeof scripts !== 'object' || Array.isArray(scripts))) {
    throw new CliError('root package.json scripts must be an object');
  }
  return loaded;
}

function assertDataDirectory(root) {
  const dataDir = path.join(root, 'data');
  if (fs.existsSync(dataDir) && !fs.statSync(dataDir).isDirectory()) {
    throw new CliError(`${dataDir} exists and is not a directory`);
  }
}

function scriptConflicts(packageJson, scripts) {
  if (!packageJson?.scripts) {
    return [];
  }
  return PLATFORM_SCRIPTS.filter((name) => packageJson.scripts[name] && packageJson.scripts[name] !== scripts[name]);
}

function writeRootPackage(root, scripts, { overwriteScripts = false } = {}) {
  const { file, packageJson } = loadRootPackage(root);
  let output;
  if (packageJson) {
    if (packageJson.scripts === undefined) {
      packageJson.scripts = {};
    } else if (!packageJson.scripts || typeof packageJson.scripts !== 'object' || Array.isArray(packageJson.scripts)) {
      throw new CliError('root package.json scripts must be an object');
    }
    for (const name of PLATFORM_SCRIPTS) {
      if (packageJson.scripts[name] && packageJson.scripts[name] !== scripts[name] && !overwriteScripts) {
        throw new CliError(`root package.json already defines ${name} differently`);
      }
      packageJson.scripts[name] = scripts[name];
    }
    output = packageJson;
  } else {
    output = {
      ...readJson(TEMPLATE_PACKAGE, 'template package.json'),
      scripts: Object.fromEntries(PLATFORM_SCRIPTS.map((name) => [name, scripts[name]])),
    };
  }
  fs.writeFileSync(file, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
}

function ensureProgressFile(root) {
  const dataDir = path.join(root, 'data');
  if (fs.existsSync(dataDir) && !fs.statSync(dataDir).isDirectory()) {
    throw new CliError(`${dataDir} exists and is not a directory`);
  }
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'progress.json');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, `${JSON.stringify({ schemaVersion: 1, domains: {} }, null, 2)}\n`, 'utf8');
  }
}

function installedPlatform(root) {
  const platformDir = path.join(root, 'platform');
  const platformFile = path.join(platformDir, 'platform.json');
  if (!fs.existsSync(platformDir) || !fs.existsSync(platformFile)) {
    return null;
  }
  try {
    return {
      platformDir,
      platformFile,
      platform: JSON.parse(fs.readFileSync(platformFile, 'utf8')),
    };
  } catch (error) {
    throw new CliError(`Cannot read installed platform version: ${error.message}`);
  }
}

function requireTemplate() {
  if (!fs.existsSync(TEMPLATE_PLATFORM)) {
    throw new CliError(`Platform template is missing: ${TEMPLATE_PLATFORM}`);
  }
}

function init(root) {
  requireRoot(root);
  requireTemplate();
  if (fs.existsSync(path.join(root, 'platform'))) {
    throw new CliError(`Platform already exists at ${path.join(root, 'platform')}; use update instead`);
  }

  const scripts = templateScripts();
  const { packageJson } = validateRootPackage(root);
  const conflicts = scriptConflicts(packageJson, scripts);
  if (conflicts.length > 0) {
    throw new CliError(`root package.json already defines ${conflicts.join(', ')} differently`);
  }
  assertDataDirectory(root);

  fs.cpSync(TEMPLATE_PLATFORM, path.join(root, 'platform'), { recursive: true });
  writeRootPackage(root, scripts);
  ensureProgressFile(root);

  console.log(`Platform installed at ${root}`);
  console.log(`Platform version: ${templateVersion()}`);
  console.log('Root scripts: lab:start, lab:verify, lab:status, lab:doctor');
  console.log('Next: run the load operation to validate domain packs under domains/, then npm run lab:start.');
}

function printPlatformErrors(errors) {
  for (const error of errors) {
    console.error(`Invalid domain ${error.dirName}: ${error.message}`);
  }
}

async function load(root) {
  requireRoot(root);
  const platform = installedPlatform(root);
  if (!platform) {
    throw new CliError('Platform is not installed; run init first');
  }
  const loaderFile = path.join(platform.platformDir, 'lib', 'pack.mjs');
  if (!fs.existsSync(loaderFile)) {
    throw new CliError('Installed platform has no domain loader; run update first');
  }

  const loader = await import(pathToFileURL(loaderFile).href);
  if (typeof loader.loadAllDomainPacks !== 'function') {
    throw new CliError('Installed platform does not support domain loading; run update first');
  }

  const { packs, errors } = loader.loadAllDomainPacks(root);
  if (packs.length === 0) {
    console.log(`No valid domain packs found under ${path.join(root, 'domains')}.`);
  }
  for (const pack of packs) {
    console.log(`Loaded ${pack.id} — ${pack.meta.title}: ${pack.coreExercises.length} core, ${pack.extensionExercises.length} extension exercise(s)`);
  }
  if (errors.length > 0) {
    printPlatformErrors(errors);
    throw new CliError(`Loaded ${packs.length} domain(s) with ${errors.length} error(s)`);
  }
  console.log('Domain packs are discovered dynamically; no registry file was changed.');
}

function backupPlatform(root, platformDir) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(root, '.lab-backups', `platform-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  fs.cpSync(platformDir, path.join(backupDir, 'platform'), { recursive: true });
  const rootPackage = path.join(root, 'package.json');
  if (fs.existsSync(rootPackage)) {
    fs.copyFileSync(rootPackage, path.join(backupDir, 'package.json'));
  }
  return backupDir;
}

function update(root) {
  requireRoot(root);
  requireTemplate();
  const platform = installedPlatform(root);
  if (!platform) {
    throw new CliError('Platform is not installed; run init first');
  }

  const previousVersion = platform.platform.platformVersion ?? 'unknown';
  const scripts = templateScripts();
  validateRootPackage(root);
  const backupDir = backupPlatform(root, platform.platformDir);
  fs.cpSync(TEMPLATE_PLATFORM, platform.platformDir, { recursive: true, force: true });
  writeRootPackage(root, scripts, { overwriteScripts: true });

  console.log(`Platform updated at ${root}`);
  console.log(`Version: ${previousVersion} -> ${templateVersion()}`);
  console.log(`Backup: ${backupDir}`);
  console.log('Preserved: domains/ packs and data/ progress data.');
}

function doctor(root) {
  requireRoot(root);
  const platform = installedPlatform(root);
  if (!platform) {
    throw new CliError('Platform is not installed; run init first');
  }
  const cliFile = path.join(platform.platformDir, 'cli.mjs');
  if (!fs.existsSync(cliFile)) {
    throw new CliError(`Installed platform CLI is missing: ${cliFile}`);
  }
  const result = spawnSync(process.execPath, [cliFile, 'doctor'], { cwd: root, stdio: 'inherit' });
  if (result.error) {
    throw new CliError(`Failed to run platform doctor: ${result.error.message}`);
  }
  return result.status ?? 1;
}

async function main() {
  const { mode, root, help } = parseArguments(process.argv.slice(2));
  if (help) {
    console.log(HELP);
    return 0;
  }
  if (!mode) {
    console.error(HELP);
    return 2;
  }

  switch (mode) {
    case 'init':
      init(root);
      return 0;
    case 'load':
      await load(root);
      return 0;
    case 'update':
      update(root);
      return 0;
    case 'doctor':
      return doctor(root);
    default:
      throw new CliError(`Unknown mode: ${mode}`);
  }
}

try {
  process.exitCode = await main();
} catch (error) {
  if (error instanceof CliError) {
    console.error(error.message);
    process.exitCode = 1;
  } else {
    console.error(error.stack ?? error.message);
    process.exitCode = 1;
  }
}
