import fs from 'node:fs';
import path from 'node:path';

export function getProgressPath(root) {
  return path.join(root, 'data', 'progress.json');
}

export function emptyProgress() {
  return { schemaVersion: 1, domains: {} };
}

export function readProgress(root) {
  const file = getProgressPath(root);
  if (!fs.existsSync(file)) {
    return emptyProgress();
  }
  const raw = fs.readFileSync(file, 'utf8');
  let data;
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`Invalid progress JSON at ${file}: ${error.message}`);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`Progress data at ${file} must be a JSON object`);
  }
  if (!data.domains || typeof data.domains !== 'object' || Array.isArray(data.domains)) {
    data.domains = {};
  }
  return data;
}

export function writeProgress(root, progress) {
  const file = getProgressPath(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(progress, null, 2)}\n`, 'utf8');
  try {
    fs.renameSync(temporary, file);
  } catch (error) {
    if (fs.existsSync(file)) {
      fs.rmSync(file, { force: true });
    }
    fs.renameSync(temporary, file);
  }
}

export function isExercisePassed(progress, domainId, exerciseId) {
  return Boolean(progress?.domains?.[domainId]?.exercises?.[exerciseId]?.passedAt);
}

export function recordPass(progress, domainId, exerciseId, now = new Date()) {
  progress.domains ??= {};
  progress.domains[domainId] ??= {};
  progress.domains[domainId].exercises ??= {};
  const timestamp = now.toISOString();
  const existing = progress.domains[domainId].exercises[exerciseId];
  if (existing) {
    existing.lastVerifiedAt = timestamp;
  } else {
    progress.domains[domainId].exercises[exerciseId] = {
      passedAt: timestamp,
      lastVerifiedAt: timestamp,
    };
  }
  return progress.domains[domainId].exercises[exerciseId];
}
