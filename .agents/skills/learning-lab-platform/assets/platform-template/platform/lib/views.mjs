import { escapeHtml, renderMarkdown } from './markdown.mjs';
import { getDomainState } from './status.mjs';

const CORE_LABEL = '20% Core';
const EXTENSION_LABEL = '80% Extension';

export function domainUrl(pack) {
  return `/domain/${encodeURIComponent(pack.id)}`;
}

function chapterUrl(pack, chapterId) {
  return `/domain/${encodeURIComponent(pack.id)}/chapter/${encodeURIComponent(chapterId)}`;
}

function packUrl(pack, packId) {
  return `/domain/${encodeURIComponent(pack.id)}/pack/${encodeURIComponent(packId)}`;
}

function exerciseUrl(pack, exerciseId) {
  return `/domain/${encodeURIComponent(pack.id)}/exercise/${encodeURIComponent(exerciseId)}`;
}

export function guideUrl(pack) {
  const guide = pack.chapters.find((chapter) => chapter.meta.kind === 'guide') ?? pack.chapters[0];
  return guide ? chapterUrl(pack, guide.id) : domainUrl(pack);
}

function tierName(stage) {
  return stage === 'extension' ? 'extension' : 'core';
}

function tierLabel(stage) {
  return stage === 'extension' ? EXTENSION_LABEL : CORE_LABEL;
}

function stripLeadingHeading(markdown) {
  return String(markdown ?? '').replace(/^\uFEFF?\s*#\s+[^\n]*(?:\n+|$)/, '');
}

function percent(passed, total) {
  return total > 0 ? Math.round((passed / total) * 100) : 0;
}

function progressRow(label, passed, total, tier) {
  const width = percent(passed, total);
  return `<div class="progress-row">
    <div class="progress-head">
      <span class="tier-badge ${tier}">${label}</span>
      <span class="progress-count">${passed}/${total}</span>
    </div>
    <div class="progress-bar ${tier}" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${passed}" aria-label="${escapeHtml(label)} progress"><span style="width:${width}%"></span></div>
  </div>`;
}

function extensionStatus(state) {
  if (!state.hasExtensions) {
    return `<div class="tier-summary"><span class="tier-badge extension">${EXTENSION_LABEL}</span><span class="muted">Not generated</span></div>`;
  }
  if (!state.extensionUnlocked) {
    return `<div class="tier-summary"><span class="tier-badge extension">${EXTENSION_LABEL}</span><span class="muted">Complete ${CORE_LABEL} to unlock</span></div>`;
  }
  return progressRow(EXTENSION_LABEL, state.extensionPassed, state.extensionTotal, 'extension');
}

function renderHeader(packs, currentDomainId, activeNav) {
  const links = packs.map((pack) => {
    const active = activeNav === 'domain' && pack.id === currentDomainId ? ' is-active' : '';
    return `<a class="nav-link${active}" href="${guideUrl(pack)}">${escapeHtml(pack.meta.title)}</a>`;
  }).join('');
  return `<header class="site-header">
    <div class="site-header-inner">
      <a class="brand" href="/" aria-label="Learning Lab home">
        <span class="brand-mark" aria-hidden="true">L</span>
        <span class="brand-name">Learning Lab</span>
      </a>
      <nav class="site-nav" aria-label="Learning domains">
        <a class="nav-link${activeNav === 'home' ? ' is-active' : ''}" href="/">Home</a>
        <a class="nav-link${activeNav === 'progress' ? ' is-active' : ''}" href="/progress">Progress</a>
        ${links}
      </nav>
    </div>
  </header>`;
}

export function renderLayout({ title, body, packs, currentDomainId, activeNav, mainClass = '' }) {
  const resolvedNav = activeNav ?? (currentDomainId ? 'domain' : 'home');
  const pageTitle = title ? `${title} · Learning Lab` : 'Learning Lab';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(pageTitle)}</title>
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/styles.css">
  <script src="/assets/app.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  ${renderHeader(packs, currentDomainId, resolvedNav)}
  <main id="main" class="page ${mainClass}">
    ${body}
  </main>
  <footer class="site-footer">Local learning platform · Progress is stored in data/progress.json</footer>
</body>
</html>`;
}

function renderDomainCard(pack, state) {
  const next = state.nextExercise;
  const primaryHref = next ? exerciseUrl(pack, next.id) : guideUrl(pack);
  const primaryLabel = next ? 'Continue learning' : 'Open guide';
  const secondary = next ? `<a class="btn ghost" href="${guideUrl(pack)}">Guide</a>` : '';
  let nextLine = '';
  if (next) {
    nextLine = `<p class="next-line"><span class="next-label">Next</span><span class="next-title">${escapeHtml(next.title)}</span></p>`;
  } else if (state.complete) {
    const title = state.hasExtensions ? 'All available content completed' : '20% Core complete; 80% Extension not generated';
    nextLine = `<p class="next-line"><span class="next-label">Status</span><span class="next-title">${title}</span></p>`;
  } else if (state.coreComplete) {
    nextLine = `<p class="next-line"><span class="next-label">Status</span><span class="next-title">20% Core complete</span></p>`;
  } else {
    nextLine = `<p class="next-line"><span class="next-label">Start here</span><span class="next-title">Start with the guide</span></p>`;
  }

  return `<article class="domain-card">
    <div class="domain-card-main">
      <div class="eyebrow">Learning domain</div>
      <h2>${escapeHtml(pack.meta.title)}</h2>
      <p class="domain-description">${escapeHtml(pack.meta.description ?? '')}</p>
      ${nextLine}
      <div class="domain-card-actions">
        <a class="btn primary" href="${primaryHref}">${primaryLabel}</a>
        ${secondary}
      </div>
    </div>
    <div class="domain-card-side">
      ${progressRow(CORE_LABEL, state.corePassed, state.coreTotal, 'core')}
      ${extensionStatus(state)}
      <p class="domain-card-note">${state.passedIds.size} passed</p>
    </div>
  </article>`;
}

export function renderHome({ packs, progress, errors = [] }) {
  const cards = packs
    .map((pack) => renderDomainCard(pack, getDomainState(pack, progress)))
    .join('');

  const warning = errors.length > 0
    ? `<div class="notice warning"><strong>${errors.length} domain(s) failed to load.</strong> Run <code>npm run lab:doctor</code> for details.</div>`
    : '';
  const empty = `<section class="empty-state">
    <h2>No domains available yet</h2>
    <p>Place a domain directory containing <code>domain.json</code> under <code>domains/</code>, then refresh this page.</p>
  </section>`;

  const body = `<div class="home-shell">
    <header class="home-hero">
      <p class="eyebrow">Local learning platform</p>
      <h1>Learning center</h1>
      <p class="lede">Choose a domain to continue reading and practicing. Do the exercises in your IDE; official verification uses trusted tests and updates progress on a pass.</p>
    </header>
    ${warning}
    ${packs.length > 0 ? `<section class="domain-list" aria-label="Learning domains">${cards}</section>` : empty}
    <section class="home-note">
      <h2>How it works</h2>
      <p>Open the domain's <code>practice/</code> folder in your IDE, complete the exercise, and run the public tests. Return to the exercise page and click “Verify exercise” to run trusted tests and update progress.</p>
    </section>
  </div>`;

  return renderLayout({
    title: 'Learning center',
    body,
    packs,
    currentDomainId: null,
    mainClass: 'home-main',
  });
}

function renderChapterNav(pack, state, activeChapterId, activePackId) {
  const chapterLinks = pack.chapters.map((chapter) => {
    const exercises = chapter.exercises;
    const passed = exercises.filter((exercise) => state.passedIds.has(exercise.id)).length;
    const active = activePackId === null && chapter.id === activeChapterId ? ' is-active' : '';
    const count = exercises.length > 0 ? `<span class="chapter-count">${passed}/${exercises.length}</span>` : '';
    return `<a class="chapter-link${active}" href="${chapterUrl(pack, chapter.id)}"><span>${escapeHtml(chapter.title)}</span>${count}</a>`;
  }).join('');

  let extensionSection;
  if (!state.hasExtensions) {
    extensionSection = '<div class="nav-empty">Not generated</div>';
  } else if (!state.extensionUnlocked) {
    extensionSection = '<div class="nav-locked">Complete 20% Core to unlock</div>';
  } else {
    extensionSection = pack.extensionPacks.map((extensionPack) => {
      const passed = extensionPack.exercises.filter((exercise) => state.passedIds.has(exercise.id)).length;
      const active = extensionPack.id === activePackId ? ' is-active' : '';
      const count = extensionPack.exercises.length > 0
        ? `<span class="chapter-count">${passed}/${extensionPack.exercises.length}</span>`
        : '';
      return `<a class="chapter-link${active}" href="${packUrl(pack, extensionPack.id)}"><span>${escapeHtml(extensionPack.title)}</span>${count}</a>`;
    }).join('');
  }

  return `<aside class="chapter-nav" aria-label="Chapters">
    <div class="sidebar-domain">
      <a class="sidebar-domain-title" href="${guideUrl(pack)}">${escapeHtml(pack.meta.title)}</a>
      <p class="sidebar-domain-description">${escapeHtml(pack.meta.description ?? '')}</p>
    </div>
    <div class="nav-group">
      <div class="nav-group-title">${CORE_LABEL}</div>
      ${chapterLinks}
    </div>
    <div class="nav-group">
      <div class="nav-group-title">${EXTENSION_LABEL}</div>
      ${extensionSection}
    </div>
  </aside>`;
}

function exerciseRows(pack, exercises, state) {
  const rows = exercises.map((exercise) => {
    const passed = state.passedIds.has(exercise.id);
    const minutes = exercise.estimatedMinutes ? `${exercise.estimatedMinutes} min` : '';
    return `<a class="exercise-row${passed ? ' is-passed' : ''}" href="${exerciseUrl(pack, exercise.id)}">
      <span class="exercise-main">
        <span class="exercise-id">${escapeHtml(exercise.id)}</span>
        <span class="exercise-title">${escapeHtml(exercise.title)}</span>
      </span>
      <span class="exercise-side">
        <span class="exercise-minutes">${escapeHtml(minutes)}</span>
        <span class="status-chip ${passed ? 'passed' : 'pending'}">${passed ? 'Passed' : 'Not verified'}</span>
      </span>
    </a>`;
  }).join('');
  return `<div class="exercise-list">${rows}</div>`;
}

function renderExerciseList(pack, exercises, state) {
  if (exercises.length === 0) {
    return '';
  }
  return `<section class="exercise-section" aria-labelledby="exercises-heading">
    <h2 id="exercises-heading">Exercises</h2>
    ${exerciseRows(pack, exercises, state)}
  </section>`;
}

function nextActionHtml(pack, state, currentExerciseId) {
  const next = state.nextExercise;
  if (next && next.id !== currentExerciseId) {
    const tier = next.stage === 'extension' ? EXTENSION_LABEL : CORE_LABEL;
    return `<div class="next-action">
      <span class="next-label">Next · ${tier}</span>
      <a class="next-title" href="${exerciseUrl(pack, next.id)}">${escapeHtml(next.title)} <span aria-hidden="true">→</span></a>
    </div>`;
  }
  if (!next) {
    if (state.coreComplete && !state.hasExtensions) {
      return '<div class="next-action"><span class="next-label">Status</span><span class="next-title">20% Core complete; 80% Extension not generated</span></div>';
    }
    if (state.complete) {
      return '<div class="next-action"><span class="next-label">Status</span><span class="next-title">All available content completed</span></div>';
    }
  }
  if (next && next.id === currentExerciseId) {
    return '<div class="next-action"><span class="next-label">Next</span><span class="next-title">Complete and verify the current exercise</span></div>';
  }
  return '';
}

function renderProgressPanel(pack, state, { currentExerciseId = null } = {}) {
  return `<section class="panel" aria-label="Progress">
    <div class="panel-kicker">Progress</div>
    <h2>${escapeHtml(pack.meta.title)}</h2>
    ${progressRow(CORE_LABEL, state.corePassed, state.coreTotal, 'core')}
    ${extensionStatus(state)}
    ${nextActionHtml(pack, state, currentExerciseId)}
  </section>`;
}

function renderChapterHint(pack) {
  return `<section class="panel hint-panel">
    <h2>How to practice</h2>
    <p>Practice in your IDE. Open <code>practice/</code> under the domain directory, run the public tests, then use the verification button on the exercise page.</p>
  </section>`;
}

function renderVerifyPanel(pack, exercise, state) {
  const passed = state.passedIds.has(exercise.id);
  const practicePath = exercise.language
    ? `domains/${pack.dirName}/practice/${exercise.language}/${exercise.id}`
    : `domains/${pack.dirName}/practice/${exercise.id}`;
  return `<section class="panel verify-panel" aria-labelledby="verify-heading">
    <div class="panel-topline">
      <span class="tier-badge ${tierName(exercise.stage)}">${tierLabel(exercise.stage)}</span>
      <span class="status-chip ${passed ? 'passed' : 'pending'}">${passed ? 'Passed' : 'Not verified'}</span>
    </div>
    <h2 id="verify-heading">Verify exercise</h2>
    <p>Verification uses trusted tests to check your implementation. Progress updates only after a pass; a failure does not change progress.</p>
    <button class="btn primary verify-button" type="button" data-verify-domain="${escapeHtml(pack.id)}" data-verify-exercise="${escapeHtml(exercise.id)}">${passed ? 'Verify again' : 'Verify'}</button>
    <p class="verify-path">Practice folder: <code>${escapeHtml(practicePath)}</code></p>
    <pre id="verify-output" class="verify-output" aria-live="polite" hidden></pre>
  </section>`;
}

function renderExercisePageShell({ packs, pack, state, chapter, exercise }) {
  const activePackId = exercise.packId ?? null;
  const activeChapterId = activePackId ? null : exercise.chapterId;
  const nav = renderChapterNav(pack, state, activeChapterId, activePackId);
  const chapterLink = chapter
    ? `<a class="meta-link" href="${chapterUrl(pack, chapter.id)}">Chapter: ${escapeHtml(chapter.title)}</a>`
    : '';
  const minutes = exercise.estimatedMinutes ? `<span class="meta">Est. ${exercise.estimatedMinutes} min</span>` : '';
  const content = `<article class="content">
    <header class="content-header">
      <div class="meta-line">
        <span class="tier-badge ${tierName(exercise.stage)}">${tierLabel(exercise.stage)}</span>
        <span class="meta-pill">Exercise</span>
        ${minutes}
      </div>
      <h1>${escapeHtml(exercise.title)}</h1>
      <p class="meta-line">${chapterLink}</p>
    </header>
    <div class="prose">${renderMarkdown(stripLeadingHeading(exercise.readme))}</div>
  </article>`;
  const rail = `<aside class="progress-rail" aria-label="Verification and progress">
    ${renderVerifyPanel(pack, exercise, state)}
    ${renderProgressPanel(pack, state, { currentExerciseId: exercise.id })}
  </aside>`;
  return `<div class="docs-layout">${nav}${content}${rail}</div>`;
}

export function renderChapterPage({ packs, pack, progress, chapter }) {
  const state = getDomainState(pack, progress);
  const nav = renderChapterNav(pack, state, chapter.id, null);
  const minutes = chapter.meta.estimatedMinutes ? `<span class="meta">Est. ${chapter.meta.estimatedMinutes} min</span>` : '';
  const kindPill = chapter.meta.kind === 'guide' ? '<span class="meta-pill">Guide</span>' : '';
  const content = `<article class="content">
    <header class="content-header">
      <div class="meta-line">
        <span class="tier-badge ${tierName(chapter.stage)}">${tierLabel(chapter.stage)}</span>
        ${kindPill}
        ${minutes}
      </div>
      <h1>${escapeHtml(chapter.title)}</h1>
    </header>
    <div class="prose">${renderMarkdown(stripLeadingHeading(chapter.theory))}</div>
    ${renderExerciseList(pack, chapter.exercises, state)}
  </article>`;
  const rail = `<aside class="progress-rail" aria-label="Progress">
    ${renderProgressPanel(pack, state)}
    ${renderChapterHint(pack)}
  </aside>`;
  return renderLayout({
    title: chapter.title,
    body: `<div class="docs-layout">${nav}${content}${rail}</div>`,
    packs,
    currentDomainId: pack.id,
  });
}

export function renderExtensionPackPage({ packs, pack, progress, extensionPack }) {
  const state = getDomainState(pack, progress);
  const nav = renderChapterNav(pack, state, null, extensionPack.id);
  const minutes = extensionPack.meta.estimatedMinutes ? `<span class="meta">Est. ${extensionPack.meta.estimatedMinutes} min</span>` : '';
  const content = `<article class="content">
    <header class="content-header">
      <div class="meta-line">
        <span class="tier-badge extension">${EXTENSION_LABEL}</span>
        <span class="meta-pill">Extension pack</span>
        ${minutes}
      </div>
      <h1>${escapeHtml(extensionPack.title)}</h1>
    </header>
    <div class="prose">${renderMarkdown(stripLeadingHeading(extensionPack.theory))}</div>
    ${renderExerciseList(pack, extensionPack.exercises, state)}
  </article>`;
  const rail = `<aside class="progress-rail" aria-label="Progress">
    ${renderProgressPanel(pack, state)}
    ${renderChapterHint(pack)}
  </aside>`;
  return renderLayout({
    title: extensionPack.title,
    body: `<div class="docs-layout">${nav}${content}${rail}</div>`,
    packs,
    currentDomainId: pack.id,
  });
}

export function renderExercisePage({ packs, pack, progress, exercise, chapter }) {
  const state = getDomainState(pack, progress);
  const body = renderExercisePageShell({ packs, pack, state, chapter, exercise });
  return renderLayout({
    title: exercise.title,
    body,
    packs,
    currentDomainId: pack.id,
  });
}

function progressChapterSection(pack, chapterId, title, url, exercises, state) {
  if (exercises.length === 0) {
    return '';
  }
  return `<section class="progress-chapter">
    <h3 class="progress-chapter-title"><a href="${url}">${escapeHtml(title)}</a></h3>
    ${exerciseRows(pack, exercises, state)}
  </section>`;
}

function renderProgressDomain(pack, state) {
  const coreSections = pack.chapters
    .map((chapter) => progressChapterSection(
      pack,
      chapter.id,
      chapter.title,
      chapterUrl(pack, chapter.id),
      chapter.exercises,
      state,
    ))
    .filter(Boolean)
    .join('');

  let extensionSections;
  if (!state.hasExtensions) {
    extensionSections = '<p class="progress-empty">80% Extension content not generated yet.</p>';
  } else if (!state.extensionUnlocked) {
    extensionSections = '<p class="progress-locked">Complete 20% Core to unlock.</p>';
  } else {
    extensionSections = pack.extensionPacks
      .map((extensionPack) => progressChapterSection(
        pack,
        extensionPack.id,
        extensionPack.title,
        packUrl(pack, extensionPack.id),
        extensionPack.exercises,
        state,
      ))
      .filter(Boolean)
      .join('');
    if (!extensionSections) {
      extensionSections = '<p class="progress-empty">No extension exercises yet.</p>';
    }
  }

  const next = state.nextExercise;
  const action = next
    ? `<a class="btn primary" href="${exerciseUrl(pack, next.id)}">Continue learning</a>`
    : `<a class="btn ghost" href="${guideUrl(pack)}">Open guide</a>`;

  return `<article class="progress-domain panel">
    <header class="progress-domain-head">
      <div>
        <h2><a href="${guideUrl(pack)}">${escapeHtml(pack.meta.title)}</a></h2>
        <div class="progress-domain-bars">
          ${progressRow(CORE_LABEL, state.corePassed, state.coreTotal, 'core')}
          ${extensionStatus(state)}
        </div>
      </div>
      <div class="progress-domain-actions">${action}</div>
    </header>
    <div class="progress-group">
      <div class="progress-group-title">20% Core</div>
      ${coreSections || '<p class="progress-empty">No core exercises yet.</p>'}
    </div>
    <div class="progress-group">
      <div class="progress-group-title">80% Extension</div>
      ${extensionSections}
    </div>
  </article>`;
}

export function renderProgressPage({ packs, progress, errors = [] }) {
  const warning = errors.length > 0
    ? `<div class="notice warning"><strong>${errors.length} domain(s) failed to load.</strong> Run <code>npm run lab:doctor</code> for details.</div>`
    : '';
  const sections = packs
    .map((pack) => renderProgressDomain(pack, getDomainState(pack, progress)))
    .join('');
  const body = `<div class="progress-page">
    <header class="home-hero">
      <p class="eyebrow">Progress</p>
      <h1>Progress overview</h1>
      <p class="lede">Progress records only exercises that pass trusted tests. Unverified or failed exercises do not change progress. 80% Extension unlocks after all 20% Core exercises pass.</p>
    </header>
    ${warning}
    ${packs.length > 0 ? `<div class="progress-domains">${sections}</div>` : `<section class="empty-state"><h2>No domains available yet</h2><p>Place a domain directory containing <code>domain.json</code> under <code>domains/</code>, then refresh this page.</p></section>`}
  </div>`;
  return renderLayout({
    title: 'Progress overview',
    body,
    packs,
    currentDomainId: null,
    activeNav: 'progress',
    mainClass: 'progress-main',
  });
}

export function renderErrorPage({ status = 404, title, message, packs, currentDomainId = null }) {
  const body = `<div class="error-page">
    <p class="eyebrow">Error ${status}</p>
    <h1>${escapeHtml(title)}</h1>
    <p class="lede">${escapeHtml(message)}</p>
    <a class="btn primary" href="/">Back to home</a>
  </div>`;
  return renderLayout({
    title,
    body,
    packs,
    currentDomainId,
    mainClass: 'error-main',
  });
}
