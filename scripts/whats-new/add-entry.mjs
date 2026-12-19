#!/usr/bin/env node
// Adds one "What's new" line for a release to the docs page.
// Usage: node scripts/whats-new/add-entry.mjs --product plugin|app --version 0.48.0
//          --date 2026-12-19 --notes-file notes.md [--page <path>]
// Standard library only. No network, no LLM: the sentence comes from fixed rules.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_LENGTH = 200;
const SECTIONS = { plugin: '## Plugin', app: '## Desktop app' };
const IGNORED_TYPES = new Set(['chore', 'ci', 'test', 'tests', 'build', 'docs', 'refactor', 'style', 'release']);

function categoryFromHeading(heading) {
  const h = heading.toLowerCase();
  if (h.includes('breaking')) return 'breaking';
  if (h.includes('feature')) return 'feat';
  if (h.includes('bug') || h.includes('fix')) return 'fix';
  if (h.includes('performance') || h.includes('perf')) return 'perf';
  return 'other';
}

function categoryFromType(type) {
  const t = type.toLowerCase();
  if (t === 'feat' || t === 'feature') return 'feat';
  if (t === 'fix') return 'fix';
  if (t === 'perf') return 'perf';
  if (IGNORED_TYPES.has(t)) return 'other';
  return 'other';
}

function stripLinks(text) {
  return text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
}

function lowerFirst(text) {
  const word = text.split(/\s+/)[0] || '';
  // Keep acronyms and mixed-case names (CEO, iOS, macOS) as they are.
  if (/[A-Z]/.test(word.slice(1))) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function upperFirst(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function parseItems(notes) {
  const items = [];
  let heading = '';
  let skipSection = false;
  let sawBreakingHeading = false;
  for (const raw of String(notes).split(/\r?\n/)) {
    const line = raw.trim();
    const h = line.match(/^#{1,6}\s+(.*)$/);
    if (h) {
      heading = h[1];
      skipSection = /new contributors/i.test(heading);
      if (/breaking/i.test(heading)) sawBreakingHeading = true;
      continue;
    }
    if (skipSection || /full changelog/i.test(line)) continue;
    const b = line.match(/^[*-]\s+(.*)$/);
    if (!b) continue;
    let text = b[1];
    // GitHub generated notes: trailing " by @user in <url>"
    text = text.replace(/\s+by\s+@\S+\s+in\s+\S+\s*$/, '');
    // release-please: trailing "([#n](url))" and "([sha](url))"
    text = text.replace(/(\s*\(\[[^\]]*\]\([^)]*\)\))+\s*$/, '');
    // release-please: "**scope:** " prefix
    text = text.replace(/^\*\*[^*]+:\*\*\s*/, '');
    let category = heading ? categoryFromHeading(heading) : 'other';
    let breaking = category === 'breaking';
    const c = text.match(/^(\w+)(\([^)]*\))?(!)?:\s+(.*)$/);
    if (c) {
      if (!heading || /what.?s changed/i.test(heading)) category = categoryFromType(c[1]);
      if (c[3]) breaking = true;
      text = c[4];
    }
    text = stripLinks(text).replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
    if (!text) continue;
    items.push({ category, breaking, text });
  }
  return { items, breaking: sawBreakingHeading || items.some((i) => i.breaking) };
}

export function summarize(notes) {
  const { items, breaking } = parseItems(notes);
  const pick = (cats) => items.filter((i) => cats.includes(i.category));
  let chosen = pick(['feat']);
  if (!chosen.length) chosen = pick(['fix', 'perf']);
  if (!chosen.length) chosen = pick(['breaking']);
  if (!chosen.length) return 'maintenance release with no user-facing changes.';

  let body = chosen.slice(0, 2).map((i) => lowerFirst(i.text)).join('; ');
  const rest = chosen.length - 2;
  if (rest > 0) body += ` and ${rest} more`;
  if (breaking) body = `breaking change. ${upperFirst(body)}`;

  if (body.length > MAX_LENGTH) {
    body = body.slice(0, MAX_LENGTH);
    const cut = body.lastIndexOf(' ');
    if (cut > 0) body = body.slice(0, cut);
    body = `${body.replace(/[\s.;,]+$/, '')}…`;
  }
  return body.endsWith('…') ? `${body}.` : `${body.replace(/\.+$/, '')}.`;
}

export function addEntry(pageText, { product, version, date, notes }) {
  const heading = SECTIONS[product];
  if (!heading) throw new Error(`Unknown product "${product}": use plugin or app.`);
  const lines = pageText.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start === -1) throw new Error(`Section "${heading}" not found in the page.`);
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end === -1) end = lines.length;

  const prefix = `- **${version}**`;
  const exists = lines.slice(start + 1, end).some((l) => l.startsWith(`${prefix} `) || l === prefix);
  if (exists) return { changed: false, text: pageText, line: null };

  const line = `${prefix} (${date}): ${summarize(notes)}`;
  let at = lines.findIndex((l, i) => i > start && i < end && l.startsWith('- '));
  if (at === -1) {
    // Empty section: put the bullet after the heading and one blank line.
    at = start + 1;
    if (lines[at] !== '') lines.splice(at, 0, '');
    at += 1;
  }
  lines.splice(at, 0, line);
  return { changed: true, text: lines.join('\n'), line };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    if (!key.startsWith('--') || argv[i + 1] === undefined) throw new Error(`Bad arguments near "${key}".`);
    args[key.slice(2)] = argv[i + 1];
  }
  return args;
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const args = parseArgs(process.argv.slice(2));
  for (const k of ['product', 'version', 'date', 'notes-file']) {
    if (!args[k]) throw new Error(`Missing --${k}.`);
  }
  if (!/^\d+\.\d+\.\d+$/.test(args.version)) throw new Error('--version must look like 1.2.3.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new Error('--date must look like 2026-12-19.');
  const page = resolve(args.page || resolve(here, '../../docs-site/src/content/docs/whats-new/index.md'));
  const result = addEntry(readFileSync(page, 'utf8'), {
    product: args.product,
    version: args.version,
    date: args.date,
    notes: readFileSync(args['notes-file'], 'utf8'),
  });
  if (!result.changed) {
    console.log(`already present: ${args.version} in ${SECTIONS[args.product]}`);
    return;
  }
  writeFileSync(page, result.text);
  console.log(result.line);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error(`error: ${e.message}`);
    process.exit(1);
  }
}
