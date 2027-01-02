// Builds demo-app.css: the part of the app's design system that the website demo uses, scoped to `.d-app`.
//
//   node scripts/demo/build-demo.mjs --ds <folder with tokens.css and styles.css> --app-version <x.y.z> --ds-ref <commit>
//     [--html <index.html>] [--js <demo.js>] [--css <demo.css>] [--out <demo-app.css>] [--check]
//
// It keeps a rule only when every class and element its selector needs is in the demo, then keeps only the
// keyframes and tokens those rules (and demo.css) reach. Nothing is copied by hand.
// Exit codes: 1 a `ds-` class the demo uses is not in styles.css (or bad input), 2 `--check` found a difference.
//
// The font assets/fonts/albert-sans-demo.woff2 is not built here. It is Albert Sans (SIL OFL 1.1) from the design system,
// cut to Basic Latin plus the punctuation of the demo, weights 400 to 560. In a Python venv:
//   pip install fonttools brotli
//   fonttools varLib.instancer <ds>/fonts/AlbertSans-VF.woff2 wght=400:560 -o /tmp/as.ttf
//   pyftsubset /tmp/as.ttf --unicodes="U+0020-007E,U+00A0,U+00B7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026" \
//     --layout-features=kern,liga --flavor=woff2 --no-hinting --desubroutinize \
//     --name-IDs='0,1,2,13,14' --output-file=assets/fonts/albert-sans-demo.woff2
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Design-system classes the markup carries although styles.css has no rule for them today. */
const NO_RULE_TODAY = new Set([
  'ds-badge--you', 'ds-button--md', 'ds-button--quiet', 'ds-chip--neutral', 'ds-decision-record',
  'ds-departments', 'ds-dispatch-row--done', 'ds-dispatch-row--working', 'ds-dispatch-row__text', 'ds-icon--16',
  'ds-icon-button--md', 'ds-logo--32', 'ds-model-picker--chat', 'ds-process--run', 'ds-section-head__badge',
  'ds-spinner__arc', 'ds-turn-activity__phase', 'ds-glyph--16', 'ds-scheduled-group',
  'ds-select--default',
]);

const SCOPE = '.d-app';
const here = dirname(fileURLToPath(import.meta.url));

function args() {
  const out = { html: join(here, '../../index.html'), js: join(here, '../../demo.js'), css: join(here, '../../demo.css'), out: join(here, '../../demo-app.css'), check: false };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') out.check = true;
    else if (/^--(ds|app-version|ds-ref|html|js|css|out)$/.test(a) && argv[i + 1] !== undefined) out[a.slice(2)] = argv[++i];
    else fail(`unknown or incomplete argument: ${a}`);
  }
  for (const need of ['ds', 'app-version', 'ds-ref']) if (!out[need]) fail(`missing --${need}`);
  return out;
}

function fail(message) {
  console.error(`build-demo: ${message}`);
  process.exit(1);
}

/* ---------- parsing ---------- */

/** Index just after the string that opens at `i`. */
function skipString(s, i) {
  const quote = s[i];
  for (i++; i < s.length && s[i] !== quote; i++) if (s[i] === '\\') i++;
  return i + 1;
}

/** CSS without comments; strings are kept as they are. */
function stripComments(s) {
  let out = '';
  for (let i = 0; i < s.length; ) {
    if (s[i] === '"' || s[i] === "'") {
      const end = skipString(s, i);
      out += s.slice(i, end);
      i = end;
    } else if (s[i] === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      i = end < 0 ? s.length : end + 2;
      out += ' ';
    } else out += s[i++];
  }
  return out;
}

/**
 * A block's content as a list of nodes: `{ decl }` for a declaration or a statement, `{ prelude, body }` for a
 * block. Braces, parentheses and strings are counted, so a `;` or `{` inside them splits nothing.
 */
function parse(s) {
  const nodes = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (c === '"' || c === "'") { i = skipString(s, i); continue; }
    if (c === '\\') { i += 2; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ';' && depth === 0) {
      const decl = s.slice(start, i).trim();
      if (decl) nodes.push({ decl });
      start = i + 1;
    } else if (c === '{' && depth === 0) {
      let open = 1;
      let j = i + 1;
      while (j < s.length && open) {
        if (s[j] === '"' || s[j] === "'") { j = skipString(s, j); continue; }
        if (s[j] === '{') open++;
        else if (s[j] === '}') open--;
        j++;
      }
      if (open) fail('unbalanced braces in the style sheet');
      nodes.push({ prelude: s.slice(start, i).trim(), body: parse(s.slice(i + 1, j - 1)) });
      i = j;
      start = j;
      continue;
    }
    i++;
  }
  const rest = s.slice(start).trim();
  if (rest) nodes.push({ decl: rest });
  return nodes;
}

/** Splits a selector list at its top-level commas. */
function splitList(s) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '"' || s[i] === "'") { i = skipString(s, i) - 1; continue; }
    if (s[i] === '(' || s[i] === '[') depth++;
    else if (s[i] === ')' || s[i] === ']') depth--;
    else if (s[i] === ',' && depth === 0) { out.push(s.slice(start, i).trim()); start = i + 1; }
  }
  out.push(s.slice(start).trim());
  return out.filter(Boolean);
}

/** What one complex selector needs outside `:not()`: its classes, element names and `:is()`-like choices. */
function needs(selector) {
  const classes = [];
  const types = [];
  const choices = [];
  let compoundStart = true;
  for (let i = 0; i < selector.length; ) {
    const c = selector[i];
    const ident = /^-?[A-Za-z_\\][\w\\-]*/.exec(selector.slice(i));
    if (c === '[') {
      while (i < selector.length && selector[i] !== ']') i = selector[i] === '"' || selector[i] === "'" ? skipString(selector, i) : i + 1;
      i++;
      compoundStart = false;
    } else if (c === '.' || c === '#') {
      const name = /^-?[A-Za-z_\\][\w\\-]*/.exec(selector.slice(i + 1))?.[0] ?? '';
      if (c === '.') classes.push(name);
      i += 1 + name.length;
      compoundStart = false;
    } else if (c === ':') {
      const head = /^::?[\w-]+/.exec(selector.slice(i))[0];
      i += head.length;
      if (selector[i] === '(') {
        let depth = 1;
        let j = i + 1;
        for (; j < selector.length && depth; j++) depth += selector[j] === '(' ? 1 : selector[j] === ')' ? -1 : 0;
        const inner = selector.slice(i + 1, j - 1);
        if (/^:(is|where|has)$/.test(head)) choices.push(splitList(inner));
        i = j;
      }
      compoundStart = false;
    } else if (/[\s>+~]/.test(c)) {
      i++;
      compoundStart = true;
    } else if (ident) {
      if (compoundStart) types.push(ident[0].toLowerCase());
      i += ident[0].length;
      compoundStart = false;
    } else {
      i++;
      compoundStart = false;
    }
  }
  return { classes, types, choices };
}

/* ---------- what the demo uses ---------- */

/** `<section id="try">` up to its own closing tag (sections nested in it are counted). */
function demoSection(page) {
  const start = page.indexOf('<section id="try"');
  if (start < 0) fail('no <section id="try"> in the page');
  const tag = /<section\b|<\/section>/g;
  tag.lastIndex = start;
  let depth = 0;
  for (let m; (m = tag.exec(page)); ) {
    depth += m[0] === '</section>' ? -1 : 1;
    if (!depth) return page.slice(start, tag.lastIndex);
  }
  return fail('<section id="try"> is not closed');
}

function inventory(html, js, css) {
  const all = `${html}\n${js}\n${css}`;
  // Class names are written as literal full strings in the three files.
  const classes = new Set(all.match(/(?<![\w-])(?:ds|is|has|d)-[a-z0-9_-]*[a-z0-9]/g) ?? []);
  const elements = new Set(['html', 'body']);
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)/g)) elements.add(m[1]);
  for (const m of js.matchAll(/<([a-z][a-z0-9]*)|\bel\('([a-z][a-z0-9]*)'/g)) elements.add(m[1] ?? m[2]);
  return { classes, elements };
}

/* ---------- pruning ---------- */

function makeFilter({ classes, elements }) {
  const possible = (selector) => {
    const n = needs(selector);
    return n.classes.every((c) => classes.has(c))
      && n.types.every((t) => elements.has(t))
      && n.choices.every((list) => list.some(possible));
  };
  // A selector that names no design-system class would reach the whole site: hold it inside the demo.
  // `:where()` adds no specificity, so the design system's own cascade order is kept.
  const scope = (selector) => {
    if (needs(selector).classes.some((c) => c.startsWith('ds-'))) return selector;
    if (/^(html|:root)$/.test(selector)) return `:where(${SCOPE})`;
    return `:where(${SCOPE}) ${selector.replace(/^(html|:root)\s+/, '')}`;
  };
  return function prune(nodes) {
    const kept = [];
    for (const node of nodes) {
      if (!node.prelude) continue; // statements such as @import or @charset
      if (/^@(media|supports|container|layer)\b/.test(node.prelude)) {
        const body = prune(node.body);
        if (body.length) kept.push({ prelude: node.prelude, body });
      } else if (/^@(keyframes|property)\b/.test(node.prelude)) {
        kept.push(node);
      } else if (node.prelude.startsWith('@')) {
        continue; // @font-face and the like: the demo brings its own font
      } else {
        const selectors = splitList(node.prelude).filter((s) => !/(^|\s)body\b/.test(s) && possible(s)).map(scope);
        if (selectors.length) kept.push({ prelude: selectors.join(','), body: node.body });
      }
    }
    return kept;
  };
}

/* ---------- keyframes and tokens ---------- */

function walk(nodes, visit) {
  for (const node of nodes) {
    visit(node);
    if (node.body && !node.prelude.startsWith('@keyframes')) walk(node.body, visit);
  }
}

const textOf = (nodes) => nodes.map((n) => n.decl ?? textOf(n.body)).join(';');
const varsIn = (text) => [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]);

/** Drops keyframes and @property rules nothing asks for. `outside` is demo.css and friends. */
function dropUnusedAtRules(nodes, outside) {
  let values = outside;
  walk(nodes, (n) => { if (n.decl && /^(animation|--)/.test(n.decl)) values += ` ${n.decl}`; });
  const words = new Set(values.match(/[\w-]+/g));
  const filter = (list) => list
    .map((n) => (n.body && /^@(media|supports|container|layer)\b/.test(n.prelude) ? { ...n, body: filter(n.body) } : n))
    .filter((n) => {
      if (n.prelude.startsWith('@keyframes')) return words.has(n.prelude.split(/\s+/)[1]);
      if (n.prelude.startsWith('@property')) return words.has(n.prelude.split(/\s+/)[1]);
      return n.body.length > 0;
    });
  return filter(nodes);
}

/** The `:root` declarations of tokens.css that are referenced, directly or through another token. */
function usedTokens(tokensCss, references) {
  const all = new Map();
  const plain = [];
  for (const node of parse(stripComments(tokensCss))) {
    if (node.prelude !== ':root') continue; // .ds-primitives only draws the colour scales
    for (const { decl } of node.body) {
      const at = decl.indexOf(':');
      const name = decl.slice(0, at).trim();
      if (name.startsWith('--')) all.set(name, decl.slice(at + 1).trim());
      else plain.push({ decl });
    }
  }
  const used = new Set();
  const queue = [...references];
  while (queue.length) {
    const name = queue.pop();
    if (used.has(name) || !all.has(name)) continue;
    used.add(name);
    queue.push(...varsIn(all.get(name)));
  }
  return [...plain, ...[...all.keys()].filter((n) => used.has(n)).map((n) => ({ decl: `${n}:${all.get(n)}` }))];
}

/* ---------- output ---------- */

/** Collapses white space outside strings. */
function squeeze(s) {
  return s.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\s+/g, (m, str) => str ?? ' ').trim();
}

function print(node) {
  if (node.decl) {
    const d = squeeze(node.decl);
    return d.replace(/^([\w-]+)\s*:\s*/, '$1:');
  }
  const blocks = node.body.some((n) => n.body);
  const inner = node.body.map(print).join(blocks ? '\n' : ';');
  return blocks ? `${squeeze(node.prelude)}{\n${inner}\n}` : `${squeeze(node.prelude)}{${inner}}`;
}

/* ---------- main ---------- */

const opt = args();
const read = (p) => readFileSync(p, 'utf8');
// Only the demo's own section counts: the rest of the page must not decide which rules are kept.
const html = demoSection(read(opt.html));
const js = read(opt.js);
const css = read(opt.css);
const styles = parse(stripComments(read(join(opt.ds, 'styles.css'))));
const use = inventory(html, js, css);

const known = new Set();
walk(styles, (n) => {
  if (!n.prelude) return;
  if (n.prelude.startsWith('@keyframes')) known.add(n.prelude.split(/\s+/)[1]);
  else if (!n.prelude.startsWith('@')) for (const m of n.prelude.matchAll(/\.(ds-[\w-]+)/g)) known.add(m[1]);
});
const missing = [...use.classes].filter((c) => c.startsWith('ds-') && !known.has(c) && !NO_RULE_TODAY.has(c)).sort();
if (missing.length) fail(`these classes are used by the demo but are not in styles.css:\n  ${missing.join('\n  ')}`);

const outside = `${css}\n${html}\n${js}`;
const rules = dropUnusedAtRules(makeFilter(use)(styles), outside);
let ruleText = '';
walk(rules, (n) => { if (n.decl) ruleText += `${n.decl};`; else if (n.prelude.startsWith('@keyframes')) ruleText += textOf(n.body); });
const tokens = usedTokens(read(join(opt.ds, 'tokens.css')), varsIn(`${ruleText}\n${outside}`));

const result = [
  '/* Generated by build-demo.mjs: do not edit.',
  `   App ${opt['app-version']}, design system ${opt['ds-ref']}.`,
  '   Design tokens and component rules (MIT) that the website demo uses, scoped to .d-app. */',
  print({ prelude: SCOPE, body: tokens }),
  ...rules.map(print),
  '',
].join('\n');

if (opt.check) {
  const same = existsSync(opt.out) && read(opt.out) === result;
  console.log(same ? 'demo-app.css is up to date' : 'demo-app.css would change');
  process.exit(same ? 0 : 2);
}
writeFileSync(opt.out, result);
console.log(`wrote ${opt.out}: ${Buffer.byteLength(result)} bytes, ${tokens.length} token declarations`);
