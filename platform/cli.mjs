#!/usr/bin/env node
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findExercise, loadAllDomainPacks } from './lib/pack.mjs';
import { readProgress, recordPass, writeProgress } from './lib/progress.mjs';
import { canVerifyExercise, getDomainState } from './lib/status.mjs';
import { verifyLearner } from './lib/learner-verify.mjs';
import { runDoctor } from './lib/doctor.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_PORT = 7788;

const HELP = `Usage: node platform/cli.mjs <command> [options]

Commands:
  start [--port <port>] [--no-open]
      Start the local dashboard on 127.0.0.1.

  verify (--exercise <domain>/<exercise-id> | --domain <domain-id>)
      Verify one exercise or every unpassed, unlocked exercise in a domain.

  status
      Print 20% Core and 80% Extension progress for every valid domain.

  doctor
      Check platform files, progress data, domain packs, adapters, and tools.

Run with npm:
  npm run lab:start
  npm run lab:verify -- --exercise rust/ownership-01
  npm run lab:status
  npm run lab:doctor
`;

function usage() {
  console.log(HELP);
}

function parseOptions(args, { valueFlags = [], booleanFlags = [] } = {}) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (!argument.startsWith('--')) {
      throw new Error(`Unexpected argument: ${argument}`);
    }
    const separator = argument.indexOf('=');
    const name = separator === -1 ? argument.slice(2) : argument.slice(2, separator);
    const inlineValue = separator === -1 ? undefined : argument.slice(separator + 1);

    if (booleanFlags.includes(name)) {
      if (inlineValue !== undefined) {
        throw new Error(`Option --${name} does not take a value`);
      }
      options[name] = true;
      continue;
    }
    if (!valueFlags.includes(name)) {
      throw new Error(`Unknown option: --${name}`);
    }
    const value = inlineValue ?? args[index + 1];
    if (!value || value.startsWith('--')) {
      throw new Error(`Missing value for --${name}`);
    }
    options[name] = value;
    if (inlineValue === undefined) {
      index += 1;
    }
  }
  return options;
}

function formatDomain(pack, state) {
  const lines = [];
  lines.push(`${pack.meta.title ?? pack.id} (${pack.id})`);
  lines.push(`  20% Core: ${state.corePassed}/${state.coreTotal}`);
  if (!state.hasExtensions) {
    lines.push('  80% Extension: not generated');
  } else if (!state.extensionUnlocked) {
    lines.push('  80% Extension: locked (complete 20% Core first)');
  } else {
    lines.push(`  80% Extension: ${state.extensionPassed}/${state.extensionTotal}`);
  }

  if (state.nextExercise) {
    const tier = state.nextTier === 'extension' ? '80% Extension' : '20% Core';
    lines.push(`  Next: ${state.nextExercise.id} — ${state.nextExercise.title} [${tier}]`);
  } else if (state.coreComplete && !state.hasExtensions) {
    lines.push('  20% Core completed; 80% Extension not generated');
  } else {
    lines.push('  Completed all available content');
  }
  return lines.join('\n');
}

function printDomainErrors(errors) {
  for (const error of errors) {
    console.error(`Invalid domain ${error.dirName}: ${error.message}`);
  }
}

function portNumber(value) {
  if (value === undefined) {
    return DEFAULT_PORT;
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid port: ${value}`);
  }
  return port;
}

function openBrowser(url) {
  let child;
  if (process.platform === 'win32') {
    child = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
  } else if (process.platform === 'darwin') {
    child = spawn('open', [url], { detached: true, stdio: 'ignore' });
  } else {
    child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
  }
  child.on('error', () => {});
  child.unref();
}

async function commandStart(args) {
  const options = parseOptions(args, { valueFlags: ['port'], booleanFlags: ['no-open', 'help'] });
  if (options.help) {
    usage();
    return 0;
  }
  const port = portNumber(options.port);
  const { startServer } = await import('./server.mjs');
  const { url } = await startServer({ root: ROOT, port });
  console.log(`Learning Lab is running at ${url}`);
  console.log('Press Ctrl+C to stop.');
  if (!options['no-open']) {
    openBrowser(url);
  }
  return null;
}

async function commandStatus(args) {
  const options = parseOptions(args, { booleanFlags: ['help'] });
  if (options.help) {
    usage();
    return 0;
  }
  const { packs, errors } = loadAllDomainPacks(ROOT);
  let progress;
  try {
    progress = readProgress(ROOT);
  } catch (error) {
    console.error(error.message);
    return 1;
  }

  if (packs.length === 0) {
    console.log('No valid domain packs found under domains/.');
  }
  for (const pack of packs) {
    console.log(formatDomain(pack, getDomainState(pack, progress)));
  }
  if (errors.length > 0) {
    printDomainErrors(errors);
    return 1;
  }
  return 0;
}

function exerciseTargets(pack, exercise, state) {
  const gate = canVerifyExercise(pack, state, exercise);
  if (!gate.allowed) {
    throw new Error(gate.message);
  }
  return [{ pack, exercise }];
}

function domainTargets(pack, state) {
  const candidates = [...pack.coreExercises];
  if (state.extensionUnlocked) {
    candidates.push(...pack.extensionExercises);
  }
  return candidates
    .filter((exercise) => !state.passedIds.has(exercise.id))
    .map((exercise) => ({ pack, exercise }));
}

function indent(text, spaces = 2) {
  const prefix = ' '.repeat(spaces);
  return String(text).split('\n').map((line) => `${prefix}${line}`).join('\n');
}

async function commandVerify(args) {
  const options = parseOptions(args, { valueFlags: ['domain', 'exercise'], booleanFlags: ['help'] });
  if (options.help) {
    usage();
    return 0;
  }
  if (options.domain && options.exercise) {
    throw new Error('Use either --exercise or --domain, not both');
  }
  if (!options.domain && !options.exercise) {
    throw new Error('Specify --exercise <domain>/<exercise-id> or --domain <domain-id>');
  }

  const { packs, errors } = loadAllDomainPacks(ROOT);
  if (errors.length > 0) {
    printDomainErrors(errors);
    return 1;
  }
  let progress;
  try {
    progress = readProgress(ROOT);
  } catch (error) {
    console.error(error.message);
    return 1;
  }

  let targets;
  if (options.exercise) {
    const parts = String(options.exercise).split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new Error('Use --exercise <domain>/<exercise-id>');
    }
    const [domainId, exerciseId] = parts;
    const pack = packs.find((item) => item.id === domainId);
    if (!pack) {
      throw new Error(`Domain not found: ${domainId}`);
    }
    const exercise = findExercise(pack, exerciseId);
    if (!exercise) {
      throw new Error(`Exercise not found: ${domainId}/${exerciseId}`);
    }
    try {
      targets = exerciseTargets(pack, exercise, getDomainState(pack, progress));
    } catch (error) {
      console.error(error.message);
      return 1;
    }
  } else {
    const pack = packs.find((item) => item.id === options.domain);
    if (!pack) {
      throw new Error(`Domain not found: ${options.domain}`);
    }
    targets = domainTargets(pack, getDomainState(pack, progress));
    if (targets.length === 0) {
      console.log(`No unpassed, unlocked exercises for domain ${pack.id}.`);
      return 0;
    }
  }

  let failures = 0;
  for (const target of targets) {
    const { pack, exercise } = target;
    console.log(`Verifying ${pack.id}/${exercise.id} ...`);
    let result;
    try {
      result = await verifyLearner({ root: ROOT, domain: pack, exercise });
    } catch (error) {
      console.log(`FAIL ${pack.id}/${exercise.id}`);
      console.log(indent(error.message));
      failures += 1;
      continue;
    }

    if (result.passed) {
      recordPass(progress, pack.id, exercise.id);
      try {
        writeProgress(ROOT, progress);
      } catch (error) {
        console.log(`FAIL ${pack.id}/${exercise.id}`);
        console.log(indent(`Verification passed, but progress could not be saved: ${error.message}`));
        failures += 1;
        continue;
      }
      console.log(`PASS ${pack.id}/${exercise.id}${result.detail ? ` (${result.detail})` : ''}`);
    } else {
      console.log(`FAIL ${pack.id}/${exercise.id}`);
      if (result.detail) {
        console.log(indent(result.detail));
      }
      failures += 1;
    }
  }

  if (failures > 0) {
    console.log(`${failures} verification(s) did not pass.`);
    return 1;
  }
  console.log('All targeted exercises passed.');
  return 0;
}

function commandDoctor(args) {
  const options = parseOptions(args, { booleanFlags: ['help'] });
  if (options.help) {
    usage();
    return 0;
  }
  const report = runDoctor(ROOT);
  for (const entry of report.entries) {
    console.log(`[${entry.level}] ${entry.message}`);
  }
  return report.ok ? 0 : 1;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === 'help' || command === '--help') {
    usage();
    return 0;
  }

  let exitCode;
  try {
    switch (command) {
      case 'start':
        exitCode = await commandStart(args);
        break;
      case 'status':
        exitCode = await commandStatus(args);
        break;
      case 'verify':
        exitCode = await commandVerify(args);
        break;
      case 'doctor':
        exitCode = commandDoctor(args);
        break;
      default:
        console.error(`Unknown command: ${command}`);
        usage();
        return 2;
    }
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  return exitCode ?? 0;
}

const exitCode = await main();
if (exitCode !== null && exitCode !== undefined) {
  process.exitCode = exitCode;
}
