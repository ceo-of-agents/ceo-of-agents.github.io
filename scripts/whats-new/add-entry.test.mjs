import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { summarize } from './add-entry.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, 'add-entry.mjs');

const PLUGIN = `## [0.47.0](https://github.com/ceo-of-agents/ceo-of-agents-core/compare/v0.46.0...v0.47.0) (2026-12-18)


### Features

* order the pending list by due date and let the CEO set an order ([#229](https://github.com/ceo-of-agents/ceo-of-agents-core/issues/229)) ([d9a956c](https://github.com/ceo-of-agents/ceo-of-agents-core/commit/d9a956c9bdd9aa4009fac7d7b0766f61c9109a94))
`;

const U = 'https://github.com/ceo-of-agents/ceo-of-agents-desktop/pull';
const APP = `## What's Changed
* ci: let a manual release run pick the tag by @someone in ${U}/156
* feat: show the due date on waiting cards by @someone in ${U}/158
* feat: put overdue items at the top of the lists by @someone in ${U}/160
* chore: release 0.1.20 by @someone in ${U}/161
* test: make tests independent of the host by @someone in ${U}/162

## New Contributors
* @newbie made their first contribution in ${U}/150


**Full Changelog**: https://github.com/ceo-of-agents/ceo-of-agents-desktop/compare/v0.1.19...v0.1.20
`;

const PAGE = `---
title: "What's new"
---

Intro.

## Plugin

- **0.39.0** (2026-12-12): old plugin line.
- **0.38.0** (2026-12-06): older plugin line.

## Desktop app

- **0.1.11** (2026-12-12): old app line.
`;

test('release-please body', () => {
  assert.equal(summarize(PLUGIN), 'order the pending list by due date and let the CEO set an order.');
});

test('github generated notes body', () => {
  assert.equal(summarize(APP), 'show the due date on waiting cards; put overdue items at the top of the lists.');
});

test('scope prefix is stripped', () => {
  const n = '### Features\n\n* **setup:** add a guided start ([#1](http://x/1)) ([abc1234](http://x/c))';
  assert.equal(summarize(n), 'add a guided start.');
});

test('fixes only', () => {
  const n = '### Bug Fixes\n\n* keep the window size ([#3](http://x/3))\n\n### Performance Improvements\n\n* load the list faster ([#4](http://x/4))';
  assert.equal(summarize(n), 'keep the window size; load the list faster.');
});

test('maintenance only', () => {
  const n = `* chore: bump deps by @a in ${U}/1\n* ci: pin actions by @a in ${U}/2\n* docs: fix typo by @a in ${U}/3`;
  assert.equal(summarize(n), 'maintenance release with no user-facing changes.');
});

test('breaking change', () => {
  const n = '### ⚠ BREAKING CHANGES\n\n* the voice file was removed\n\n### Features\n\n* add a new skill';
  assert.equal(summarize(n), 'breaking change. Add a new skill.');
  assert.equal(summarize(`* feat!: rename the folder by @a in ${U}/9`), 'breaking change. Rename the folder.');
});

test('and N more', () => {
  const n = '### Features\n\n* one thing\n* two things\n* three things\n* four things\n* five things';
  assert.equal(summarize(n), 'one thing; two things and 3 more.');
});

test('acronym keeps its capitals', () => {
  assert.equal(summarize('### Features\n\n* CEO view shows more'), 'CEO view shows more.');
});

test('long text is cut at a word boundary', () => {
  const n = `### Features\n\n* ${'word '.repeat(80)}`;
  const s = summarize(n);
  assert.ok(s.length <= 203);
  assert.ok(s.endsWith('….'));
});

function run(page, args) {
  return spawnSync('node', [script, ...args, '--page', page], { encoding: 'utf8' });
}

function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'whats-new-'));
  const page = join(dir, 'index.md');
  const notes = join(dir, 'notes.md');
  writeFileSync(page, PAGE);
  writeFileSync(notes, PLUGIN);
  return { page, notes };
}

test('inserts as first bullet of the right section and is idempotent', () => {
  const { page, notes } = setup();
  const args = ['--product', 'plugin', '--version', '0.47.0', '--date', '2026-12-18', '--notes-file', notes];
  const first = run(page, args);
  assert.equal(first.status, 0);
  const expected = PAGE.replace(
    '## Plugin\n\n',
    '## Plugin\n\n- **0.47.0** (2026-12-18): order the pending list by due date and let the CEO set an order.\n',
  );
  assert.equal(readFileSync(page, 'utf8'), expected);
  const second = run(page, args);
  assert.equal(second.status, 0);
  assert.match(second.stdout, /already present/);
  assert.equal(readFileSync(page, 'utf8'), expected);
});

test('app goes to the Desktop app section only', () => {
  const { page, notes } = setup();
  writeFileSync(notes, APP);
  const r = run(page, ['--product', 'app', '--version', '0.1.20', '--date', '2026-12-19', '--notes-file', notes]);
  assert.equal(r.status, 0);
  const text = readFileSync(page, 'utf8');
  assert.ok(text.includes('## Desktop app\n\n- **0.1.20** (2026-12-19): show the due date'));
  assert.ok(text.includes('## Plugin\n\n- **0.39.0**'));
});

test('missing section fails', () => {
  const { page, notes } = setup();
  writeFileSync(page, '# Title\n\n## Plugin\n\n- **0.1.0** (2026-01-01): x.\n');
  const r = run(page, ['--product', 'app', '--version', '0.1.20', '--date', '2026-12-19', '--notes-file', notes]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Section "## Desktop app" not found/);
});
