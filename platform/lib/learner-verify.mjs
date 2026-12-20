import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ADAPTER_ID_RE = /^[a-z0-9][a-z0-9-]*$/;

export async function verifyLearner({ root, domain, exercise }) {
  const adapterId = exercise?.meta?.adapter;
  if (typeof adapterId !== 'string' || !ADAPTER_ID_RE.test(adapterId)) {
    throw new Error(`Invalid adapter id for exercise "${exercise?.id}": ${adapterId}`);
  }

  const adapterDir = path.join(root, 'platform', 'adapters', adapterId);
  const adapterFile = path.join(adapterDir, 'verify.mjs');
  if (!fs.existsSync(adapterFile)) {
    throw new Error(`Adapter "${adapterId}" is not available at ${adapterDir}`);
  }

  const adapterModule = await import(pathToFileURL(adapterFile).href);
  if (typeof adapterModule.verifyLearner !== 'function') {
    throw new Error(`Adapter "${adapterId}" does not export verifyLearner`);
  }

  const result = await adapterModule.verifyLearner({
    domainDir: domain.dirPath,
    practiceDir: path.join(domain.dirPath, 'practice'),
    exercise,
  });

  return {
    passed: result?.passed === true,
    detail: typeof result?.detail === 'string' ? result.detail : '',
  };
}
