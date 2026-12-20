const CODE_TOKEN_OPEN = '\uE000';
const CODE_TOKEN_CLOSE = '\uE001';
const LINK_TOKEN_OPEN = '\uE100';
const LINK_TOKEN_CLOSE = '\uE101';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return character;
    }
  });
}

function isSafeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  if (/^(https?:|mailto:)/i.test(trimmed)) {
    return true;
  }
  return !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
}

function restoreTokens(text, codeTokens, linkTokens) {
  let output = text;
  output = output.replace(new RegExp(`${LINK_TOKEN_OPEN}(\\d+)${LINK_TOKEN_CLOSE}`, 'g'), (match, index) => linkTokens[Number(index)] ?? '');
  output = output.replace(new RegExp(`${CODE_TOKEN_OPEN}(\\d+)${CODE_TOKEN_CLOSE}`, 'g'), (match, index) => codeTokens[Number(index)] ?? '');
  return output;
}

function renderInline(text) {
  if (!text) {
    return '';
  }
  const codeTokens = [];
  const linkTokens = [];
  let output = escapeHtml(text);

  output = output.replace(/`([^`\n]+)`/g, (match, code) => {
    codeTokens.push(`<code>${code}</code>`);
    return `${CODE_TOKEN_OPEN}${codeTokens.length - 1}${CODE_TOKEN_CLOSE}`;
  });

  output = output.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
    const url = href.replace(/&amp;/g, '&');
    if (!isSafeUrl(url)) {
      return match;
    }
    const restoredLabel = restoreTokens(label, codeTokens, linkTokens);
    linkTokens.push(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${restoredLabel}</a>`);
    return `${LINK_TOKEN_OPEN}${linkTokens.length - 1}${LINK_TOKEN_CLOSE}`;
  });

  output = output.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  output = output.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  return restoreTokens(output, codeTokens, linkTokens);
}

function renderParagraph(lines) {
  return `<p>${renderInline(lines.join('\n')).replace(/\n/g, '<br>')}</p>`;
}

function isTableStart(lines, index) {
  if (index + 1 >= lines.length) {
    return false;
  }
  const header = lines[index];
  const separator = lines[index + 1];
  if (!header.includes('|') || !separator.includes('-')) {
    return false;
  }
  const separatorCells = splitTableRow(separator);
  return separatorCells.length > 0 && separatorCells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function splitTableRow(line) {
  let value = line.trim();
  if (value.startsWith('|')) {
    value = value.slice(1);
  }
  if (value.endsWith('|')) {
    value = value.slice(0, -1);
  }
  return value.split('|').map((cell) => cell.trim());
}

function parseTable(lines, startIndex) {
  const header = splitTableRow(lines[startIndex]);
  const alignments = splitTableRow(lines[startIndex + 1]).map((cell) => {
    const trimmed = cell.trim();
    const left = trimmed.startsWith(':');
    const right = trimmed.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
  const rows = [];
  let index = startIndex + 2;
  while (index < lines.length) {
    if (!lines[index].trim() || !lines[index].includes('|')) {
      break;
    }
    rows.push(splitTableRow(lines[index]));
    index += 1;
  }

  const renderCell = (tag, value, indexInRow) => {
    const alignment = alignments[indexInRow] ?? 'left';
    return `<${tag} style="text-align:${alignment}">${renderInline(value)}</${tag}>`;
  };

  const head = header.map((cell, indexInRow) => renderCell('th', cell, indexInRow)).join('');
  const body = rows.map((row) => {
    const cells = header.map((_, indexInRow) => renderCell('td', row[indexInRow] ?? '', indexInRow)).join('');
    return `<tr>${cells}</tr>`;
  }).join('');
  return {
    html: `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`,
    nextIndex: index,
  };
}

function listMarker(line) {
  const match = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
  if (!match) {
    return null;
  }
  return {
    indent: match[1].length,
    marker: match[2],
    ordered: /^\d+\.$/.test(match[2]),
    text: match[3],
  };
}

function dedentItem(itemLines, baseIndent) {
  if (baseIndent === 0) {
    return itemLines;
  }
  return [itemLines[0], ...itemLines.slice(1).map((line) => {
    let removed = 0;
    while (removed < baseIndent && line[removed] === ' ') {
      removed += 1;
    }
    return line.slice(removed);
  })];
}

function parseList(lines, startIndex) {
  const first = listMarker(lines[startIndex]);
  if (!first) {
    return { html: '', nextIndex: startIndex };
  }
  const baseIndent = first.indent;
  const ordered = first.ordered;
  const items = [];
  let index = startIndex;

  while (index < lines.length) {
    if (!lines[index].trim()) {
      break;
    }
    const marker = listMarker(lines[index]);
    if (!marker || marker.indent !== baseIndent || marker.ordered !== ordered) {
      break;
    }

    const itemLines = [marker.text];
    index += 1;
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) {
        break;
      }
      const nested = listMarker(line);
      if (nested && nested.indent === baseIndent) {
        break;
      }
      const indent = line.match(/^\s*/)[0].length;
      if (indent <= baseIndent) {
        if (/^#{1,6}\s/.test(line) || /^\s*(```|~~~)/.test(line) || /^\s*>/.test(line) || isTableStart(lines, index) || /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
          break;
        }
      }
      itemLines.push(line);
      index += 1;
    }
    items.push(itemLines);
  }

  const tag = ordered ? 'ol' : 'ul';
  const htmlItems = items.map((itemLines) => {
    const normalized = dedentItem(itemLines, baseIndent);
    let content;
    if (normalized.length === 1 && !normalized[0].trim().includes('\n')) {
      content = renderInline(normalized[0]);
    } else {
      content = renderBlocks(normalized);
    }
    return `<li>${content}</li>`;
  }).join('');
  return { html: `<${tag}>${htmlItems}</${tag}>`, nextIndex: index };
}

function isHorizontalRule(line) {
  return /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
}

function isBlockStart(lines, index) {
  const line = lines[index];
  return /^\s*(```|~~~)/.test(line) ||
    /^#{1,6}\s/.test(line) ||
    /^\s*>/.test(line) ||
    listMarker(line) !== null ||
    isHorizontalRule(line) ||
    isTableStart(lines, index);
}

function renderBlocks(lines) {
  const html = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*(```+|~~~+)\s*([A-Za-z0-9_+-]*)\s*$/);
    if (fence) {
      const marker = fence[1][0];
      const minimumLength = fence[1].length;
      const closing = new RegExp(`^\\s*${marker}{${minimumLength},}\\s*$`);
      const code = [];
      index += 1;
      while (index < lines.length && !closing.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) {
        index += 1;
      }
      const language = fence[2] ? ` class="language-${escapeHtml(fence[2])}"` : '';
      html.push(`<div class="code-block"><pre><code${language}>${escapeHtml(code.join('\n'))}</code></pre></div>`);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (isHorizontalRule(line)) {
      html.push('<hr>');
      index += 1;
      continue;
    }

    if (isTableStart(lines, index)) {
      const table = parseTable(lines, index);
      html.push(table.html);
      index = table.nextIndex;
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ''));
        index += 1;
      }
      html.push(`<blockquote>${renderBlocks(quoteLines)}</blockquote>`);
      continue;
    }

    if (listMarker(line)) {
      const list = parseList(lines, index);
      html.push(list.html);
      index = list.nextIndex;
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines, index)) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    html.push(renderParagraph(paragraphLines));
  }
  return html.join('\n');
}

export function renderMarkdown(markdown) {
  const source = String(markdown ?? '').replace(/\r\n?/g, '\n');
  return renderBlocks(source.split('\n'));
}
