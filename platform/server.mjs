import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  findChapter,
  findExercise,
  findExtensionPack,
  getGuideChapter,
  loadAllDomainPacks,
} from './lib/pack.mjs';
import { readProgress, recordPass, writeProgress } from './lib/progress.mjs';
import { canVerifyExercise, getDomainState } from './lib/status.mjs';
import { verifyLearner } from './lib/learner-verify.mjs';
import {
  guideUrl,
  renderChapterPage,
  renderErrorPage,
  renderExercisePage,
  renderExtensionPackPage,
  renderHome,
  renderProgressPage,
} from './lib/views.mjs';

const STATIC_FILES = new Map([
  ['styles.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['favicon.svg', 'image/svg+xml; charset=utf-8'],
]);

function sendHtml(response, status, html) {
  const body = Buffer.from(html, 'utf8');
  response.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  response.end(body);
}

function sendJson(response, status, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  response.end(body);
}

function sendErrorPage(response, { status = 404, title, message, packs = [], currentDomainId = null, errors = [] }) {
  sendHtml(response, status, renderErrorPage({ status, title, message, packs, currentDomainId, errors }));
}

function findPack(packs, id) {
  return packs.find((pack) => pack.id === id) ?? null;
}

function decodeSegments(rawPath) {
  return rawPath.split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));
}

function readJsonBody(request, limit = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Request body is too large'));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (error) {
        reject(new Error('Request body is not valid JSON'));
      }
    });
    request.on('error', reject);
  });
}

function context(root) {
  const { packs, errors } = loadAllDomainPacks(root);
  const progress = readProgress(root);
  return { packs, errors, progress };
}

async function handleVerifyRequest(root, request, response) {
  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    sendJson(response, 400, { error: error.message });
    return;
  }

  const { domainId, exerciseId } = body ?? {};
  if (typeof domainId !== 'string' || typeof exerciseId !== 'string' || !domainId || !exerciseId) {
    sendJson(response, 400, { error: 'domainId and exerciseId are required' });
    return;
  }

  const { packs, progress } = context(root);
  const pack = findPack(packs, domainId);
  if (!pack) {
    sendJson(response, 404, { error: `Domain not found: ${domainId}` });
    return;
  }
  const exercise = findExercise(pack, exerciseId);
  if (!exercise) {
    sendJson(response, 404, { error: `Exercise not found: ${exerciseId}` });
    return;
  }

  const state = getDomainState(pack, progress);
  const gate = canVerifyExercise(pack, state, exercise);
  if (!gate.allowed) {
    sendJson(response, 403, { error: gate.message });
    return;
  }

  let result;
  try {
    result = await verifyLearner({ root, domain: pack, exercise });
  } catch (error) {
    sendJson(response, 500, { error: error.message });
    return;
  }

  if (result.passed) {
    recordPass(progress, pack.id, exercise.id);
    try {
      writeProgress(root, progress);
    } catch (error) {
      sendJson(response, 500, { error: `Verification passed, but progress could not be saved: ${error.message}` });
      return;
    }
  }

  const updatedState = getDomainState(pack, progress);
  sendJson(response, 200, {
    passed: result.passed,
    detail: result.detail,
    progress: {
      corePassed: updatedState.corePassed,
      coreTotal: updatedState.coreTotal,
      extensionPassed: updatedState.extensionPassed,
      extensionTotal: updatedState.extensionTotal,
    },
  });
}

async function handleRequest(root, request, response) {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  let segments;
  try {
    segments = decodeSegments(url.pathname);
  } catch {
    sendErrorPage(response, {
      status: 400,
      title: 'Invalid request',
      message: 'The request URL could not be parsed.',
    });
    return;
  }

  if (segments[0] === 'assets' && segments.length === 2 && request.method === 'GET') {
    const contentType = STATIC_FILES.get(segments[1]);
    if (!contentType) {
      sendJson(response, 404, { error: 'Asset not found' });
      return;
    }
    const file = path.join(root, 'platform', 'web', segments[1]);
    try {
      const data = fs.readFileSync(file);
      response.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': data.length,
        'Cache-Control': 'no-cache',
      });
      response.end(data);
    } catch {
      sendJson(response, 404, { error: 'Asset not found' });
    }
    return;
  }

  if (segments[0] === 'api' && segments[1] === 'verify' && segments.length === 2) {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'Method not allowed' });
      return;
    }
    await handleVerifyRequest(root, request, response);
    return;
  }

  if (request.method !== 'GET') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  const { packs, errors, progress } = context(root);

  if (segments.length === 0) {
    sendHtml(response, 200, renderHome({ packs, progress, errors }));
    return;
  }

  if (segments.length === 1 && segments[0] === 'progress') {
    sendHtml(response, 200, renderProgressPage({ packs, progress, errors }));
    return;
  }

  if (segments[0] === 'domain' && segments.length >= 2) {
    const pack = findPack(packs, segments[1]);
    if (!pack) {
      sendErrorPage(response, {
        status: 404,
        title: 'Domain not found',
        message: `No domain found: ${segments[1]}`,
        packs,
      });
      return;
    }

    if (segments.length === 2) {
      if (!getGuideChapter(pack)) {
        sendErrorPage(response, {
          status: 404,
          title: 'Domain has no chapters',
          message: 'This domain has no chapters to display yet.',
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      response.writeHead(302, { Location: guideUrl(pack) });
      response.end();
      return;
    }

    if (segments[2] === 'chapter' && segments.length === 4) {
      const chapter = findChapter(pack, segments[3]);
      if (!chapter) {
        sendErrorPage(response, {
          status: 404,
          title: 'Chapter not found',
          message: `No chapter found: ${segments[3]}`,
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      sendHtml(response, 200, renderChapterPage({ packs, pack, progress, chapter }));
      return;
    }

    if (segments[2] === 'pack' && segments.length === 4) {
      const extensionPack = findExtensionPack(pack, segments[3]);
      if (!extensionPack) {
        sendErrorPage(response, {
          status: 404,
          title: 'Extension pack not found',
          message: `No extension pack found: ${segments[3]}`,
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      const state = getDomainState(pack, progress);
      if (!state.extensionUnlocked) {
        sendErrorPage(response, {
          status: 403,
          title: 'Extension locked',
          message: 'Complete every 20% Core exercise in this domain to open the 80% Extension content.',
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      sendHtml(response, 200, renderExtensionPackPage({ packs, pack, progress, extensionPack }));
      return;
    }

    if (segments[2] === 'exercise' && segments.length === 4) {
      const exercise = findExercise(pack, segments[3]);
      if (!exercise) {
        sendErrorPage(response, {
          status: 404,
          title: 'Exercise not found',
          message: `No exercise found: ${segments[3]}`,
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      const state = getDomainState(pack, progress);
      const gate = canVerifyExercise(pack, state, exercise);
      if (!gate.allowed) {
        sendErrorPage(response, {
          status: 403,
          title: 'Extension locked',
          message: 'Complete every 20% Core exercise in this domain to open the 80% Extension content.',
          packs,
          currentDomainId: pack.id,
        });
        return;
      }
      const chapter = findChapter(pack, exercise.chapterId) ?? null;
      sendHtml(response, 200, renderExercisePage({ packs, pack, progress, exercise, chapter }));
      return;
    }
  }

  sendErrorPage(response, {
    status: 404,
    title: 'Page not found',
    message: 'The requested page does not exist.',
    packs,
  });
}

export function createServer({ root }) {
  return http.createServer((request, response) => {
    handleRequest(root, request, response).catch((error) => {
      console.error(error);
      if (response.headersSent) {
        response.destroy();
        return;
      }
      if ((request.url ?? '').startsWith('/api/')) {
        sendJson(response, 500, { error: 'Internal server error' });
      } else {
        let packs = [];
        try {
          ({ packs } = loadAllDomainPacks(root));
        } catch {
          packs = [];
        }
        sendErrorPage(response, {
          status: 500,
          title: 'Page failed to load',
          message: 'An error occurred while reading data. Check domain packs and progress data, then run npm run lab:doctor for diagnostics.',
          packs,
        });
      }
    });
  });
}

function listen(server, port, host) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

export async function startServer({ root, port = 7788, host = '127.0.0.1' }) {
  const server = createServer({ root });
  try {
    await listen(server, port, host);
  } catch (error) {
    if (error.code === 'EADDRINUSE' && port !== 0) {
      await listen(server, 0, host);
    } else {
      throw error;
    }
  }
  const address = server.address();
  const actualPort = address && typeof address === 'object' ? address.port : port;
  return {
    server,
    port: actualPort,
    url: `http://${host}:${actualPort}`,
  };
}
