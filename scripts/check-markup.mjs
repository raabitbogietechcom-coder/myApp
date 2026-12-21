/**
 * Static validation for theme markup (parts/ + patterns/).
 *
 * Catches the failure modes that PHP lint, the theme.json contract, and the
 * jsdom smoke test cannot see:
 *
 *  1. Unbalanced/invalid block comment delimiters (breaks template rendering).
 *  2. `wp:template-part` references to parts that are not registered in
 *     theme.json or do not exist on disk.
 *  3. `data-lucide` names that are not in the curated icon map — Lucide fails
 *     silently, so a typo ships an invisible icon.
 *  4. Buttons without an accessible name.
 *  5. Dialog overlays missing `role="dialog"`/`aria-modal`/label or `x-cloak`
 *     (flash of overlay before Alpine boots).
 *  6. Alpine plugins that are not bundled (e.g. `x-collapse`) or components
 *     that are not registered with `Alpine.data()`.
 *  7. Pattern header metadata (Title/Slug/Categories) and unknown categories.
 *  8. Forbidden legacy front-end dependencies (jQuery, wc-cart-fragments).
 *  9. Template composition: required templates exist, each renders the header
 *     and footer parts, every `<main>` carries the `supermart-main` skip
 *     target, no template re-declares the overlay parts that the header
 *     already nests, and every `wp:pattern` slug resolves.
 *
 * Usage: node scripts/check-markup.mjs
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const failures = [];
const passes = [];

const fail = (file, message) => failures.push(`${file}: ${message}`);
const pass = (message) => passes.push(message);

const read = (path) => readFileSync(join(ROOT, path), 'utf8');

/* -------------------------------------------------------------------------- */
/* Collect files                                                              */
/* -------------------------------------------------------------------------- */

const partFiles = readdirSync(join(ROOT, 'parts'))
  .filter((name) => name.endsWith('.html'))
  .map((name) => `parts/${name}`);

const patternFiles = existsSync(join(ROOT, 'patterns'))
  ? readdirSync(join(ROOT, 'patterns'))
      .filter((name) => name.endsWith('.php'))
      .map((name) => `patterns/${name}`)
  : [];

const templateFiles = existsSync(join(ROOT, 'templates'))
  ? readdirSync(join(ROOT, 'templates'))
      .filter((name) => name.endsWith('.html'))
      .map((name) => `templates/${name}`)
  : [];

if (partFiles.length === 0) {
  fail('parts/', 'no template parts found');
}

if (templateFiles.length === 0) {
  fail('templates/', 'no block templates found');
}

/** Strip PHP so block-comment scanning sees pure markup. */
const stripPhp = (source) => source.replace(/<\?php[\s\S]*?\?>/g, '');

/** Strip HTML comments (they are documentation, not rendered markup). */
const stripComments = (source) => source.replace(/<!--[\s\S]*?-->/g, '');

/**
 * Collect opening tags with a quote-aware scan.
 *
 * A naive `/<div[^>]*>/` fails on attributes such as
 * `x-init="... (product) => (qty = 1)"`, where the `>` belongs to an arrow
 * function inside a quoted value. This walks the string and only stops at a
 * `>` that is outside any quote.
 *
 * @param {string} markup
 * @param {string} tagName
 * @returns {{ attrs: string, inner: string }[]}
 */
function scanTags(markup, tagName) {
  const tags = [];
  const openPrefix = `<${tagName}`;
  let cursor = 0;

  while ((cursor = markup.indexOf(openPrefix, cursor)) !== -1) {
    const after = markup[cursor + openPrefix.length];

    if (after && !/[\s/>]/.test(after)) {
      cursor += openPrefix.length;
      continue;
    }

    let index = cursor + openPrefix.length;
    let quote = null;

    for (; index < markup.length; index += 1) {
      const char = markup[index];

      if (quote) {
        if (char === quote) {
          quote = null;
        }
        continue;
      }

      if (char === '"' || char === "'") {
        quote = char;
        continue;
      }

      if (char === '>') {
        break;
      }
    }

    const attrs = markup.slice(cursor + openPrefix.length, index);
    const closeIndex = markup.indexOf(`</${tagName}>`, index);
    const inner = closeIndex === -1 ? '' : markup.slice(index + 1, closeIndex);

    tags.push({ attrs, inner });
    cursor = index + 1;
  }

  return tags;
}

const documents = [
  ...partFiles.map((file) => ({ file, raw: read(file), php: false })),
  ...patternFiles.map((file) => ({ file, raw: read(file), php: true })),
  ...templateFiles.map((file) => ({ file, raw: read(file), php: false })),
].map((doc) => ({
  ...doc,
  // Block scanning ignores PHP and HTML comments.
  markup: stripComments(doc.php ? stripPhp(doc.raw) : doc.raw),
  // A11y scanning keeps PHP so translated button labels count as text.
  accessible: stripComments(doc.raw),
}));

/* -------------------------------------------------------------------------- */
/* 1. Block comment balance                                                   */
/* -------------------------------------------------------------------------- */

const BLOCK_RE = /<!--\s*(\/)?wp:([a-z0-9-]+)((?:"[^"]*"|[^>])*?)(\/)?-->/g;

for (const { file, markup } of documents) {
  const stack = [];
  let match;
  let balanceOk = true;

  BLOCK_RE.lastIndex = 0;

  while ((match = BLOCK_RE.exec(markup)) !== null) {
    const [, closing, name, , selfClosing] = match;

    if (selfClosing) {
      continue;
    }

    if (closing) {
      const open = stack.pop();
      if (open !== name) {
        fail(file, `block close </wp:${name}> does not match <wp:${open ?? 'none'}>`);
        balanceOk = false;
        break;
      }
    } else {
      stack.push(name);
    }
  }

  if (balanceOk && stack.length > 0) {
    fail(file, `unclosed block(s): ${stack.map((name) => `<wp:${name}>`).join(', ')}`);
    balanceOk = false;
  }

  if (balanceOk) {
    pass(`block markup balanced — ${file}`);
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Template part references                                                */
/* -------------------------------------------------------------------------- */

const themeJson = JSON.parse(read('theme.json'));
const registeredParts = new Set((themeJson.templateParts ?? []).map((part) => part.name));

for (const { file, markup } of documents) {
  for (const match of markup.matchAll(/<!--\s*wp:template-part\s+({[^}]*})\s*\/-->/g)) {
    let attributes;
    try {
      attributes = JSON.parse(match[1]);
    } catch {
      fail(file, `template-part attribute JSON is invalid: ${match[1]}`);
      continue;
    }

    const slug = attributes.slug;

    if (!slug) {
      fail(file, 'template-part is missing a slug');
      continue;
    }

    if (!registeredParts.has(slug)) {
      fail(file, `template-part "${slug}" is not registered in theme.json templateParts`);
    }

    if (!existsSync(join(ROOT, 'parts', `${slug}.html`))) {
      fail(file, `template-part "${slug}" has no parts/${slug}.html file`);
    }

    if (registeredParts.has(slug) && existsSync(join(ROOT, 'parts', `${slug}.html`))) {
      pass(`template-part "${slug}" resolves (${file})`);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Lucide icon slugs                                                       */
/* -------------------------------------------------------------------------- */

const uiSource = read('assets/src/js/ui.js');
const iconBlock = uiSource.match(/const ICONS = \{([\s\S]*?)\n\};/);

if (!iconBlock) {
  fail('assets/src/js/ui.js', 'could not locate the ICONS map');
} else {
  const icons = new Set(
    iconBlock[1]
      .split(',')
      .map((entry) => entry.trim().split(':')[0].trim())
      .filter((entry) => /^[A-Za-z0-9]+$/.test(entry)),
  );

  const toPascal = (slug) =>
    slug
      .split('-')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');

  let iconRefs = 0;
  const unknown = new Set();

  for (const { file, markup } of documents) {
    for (const match of markup.matchAll(/data-lucide="([^"]+)"/g)) {
      iconRefs += 1;
      const slug = match[1].trim();
      if (!icons.has(toPascal(slug))) {
        unknown.add(`${slug} (${file})`);
      }
    }
  }

  unknown.forEach((entry) => fail('data-lucide', `icon not registered in ui.js ICONS: ${entry}`));

  if (unknown.size === 0) {
    pass(`all ${iconRefs} Lucide icon references exist in the curated ${icons.size}-icon map`);
  }
}

/* -------------------------------------------------------------------------- */
/* 4. Accessible names on buttons                                             */
/* -------------------------------------------------------------------------- */

for (const { file, accessible } of documents) {
  let unnamed = 0;

  for (const { attrs, inner } of scanTags(accessible, 'button')) {
    const hasLabel = /(?:^|\s)(?::|x-bind:)?aria-label\s*=/.test(attrs);
    const hasTitle = /\stitle\s*=/.test(attrs);
    const text = inner
      // Protect server-rendered labels before tag stripping: `<?php … ?>`
      // contains the only text of e.g. `<span><?php esc_html_e( … ) ?></span>`.
      .replace(/<\?php[\s\S]*?\?>/g, ' PHP ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .trim();

    if (!hasLabel && !hasTitle && text.length === 0) {
      unnamed += 1;
    }
  }

  if (unnamed > 0) {
    fail(file, `${unnamed} <button> element(s) have no accessible name`);
  } else {
    pass(`every <button> has an accessible name — ${file}`);
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Dialog overlays                                                         */
/* -------------------------------------------------------------------------- */

for (const { file, markup } of documents) {
  const dialogs = scanTags(markup, 'div')
    .map((tag) => tag.attrs)
    .filter((attrs) => /\srole="dialog"/.test(attrs));

  if (dialogs.length === 0) {
    continue;
  }

  dialogs.forEach((attributes, index) => {
    const id = attributes.match(/\sid="([^"]+)"/)?.[1] ?? `#${index}`;
    const labelled =
      /\saria-labelledby\s*=/.test(attributes) || /\s(?::|x-bind:)?aria-label\s*=/.test(attributes);

    if (!/\saria-modal="true"/.test(attributes)) {
      fail(file, `${id} is role="dialog" without aria-modal="true"`);
    }
    if (!labelled) {
      fail(file, `${id} is role="dialog" without aria-labelledby/aria-label`);
    }
    if (!/\sx-cloak/.test(attributes)) {
      fail(file, `${id} is role="dialog" without x-cloak (flashes before Alpine boots)`);
    }
    if (!/\sx-trap/.test(markup)) {
      fail(file, `${id} does not use x-trap for focus trapping`);
    }
  });

  pass(`${dialogs.length} dialog overlay(s) have modal semantics + focus trap — ${file}`);
}

/* -------------------------------------------------------------------------- */
/* 6. Alpine plugins and components                                           */
/* -------------------------------------------------------------------------- */

const alpineSource = read('assets/src/js/alpine.js');
const registeredComponents = new Set(
  [...alpineSource.matchAll(/Alpine\.data\(\s*'([a-z-]+)'/g)].map((match) => match[1]),
);

for (const { file, markup } of documents) {
  for (const match of markup.matchAll(/\sx-data="([^"]*)"/g)) {
    const expression = match[1].trim();

    if (expression === '' || expression.startsWith('{')) {
      continue;
    }

    const name = expression.split(/[(\s]/)[0];

    if (/^[a-z][a-z0-9-]*$/.test(name) && !registeredComponents.has(name)) {
      fail(file, `x-data="${expression}" uses a component that alpine.js never registers`);
    }
  }

  for (const match of markup.matchAll(/\s(x-collapse|x-intersect|x-mask)\b/g)) {
    fail(
      file,
      `"${match[1]}" comes from an Alpine plugin that is not bundled (only @alpinejs/focus is)`,
    );
  }
}

pass(`x-data components resolve against Alpine.data() (${[...registeredComponents].join(', ')})`);

/* -------------------------------------------------------------------------- */
/* 7. Pattern metadata                                                        */
/* -------------------------------------------------------------------------- */

const setupSource = read('inc/setup.php');
const themeCategories = new Set(
  [...setupSource.matchAll(/register_block_pattern_category\(\s*'([a-z0-9-]+)'/g)].map((m) => m[1]),
);
// Categories shipped by WordPress core.
const coreCategories = new Set(['featured', 'banner', 'call-to-action', 'footer', 'header', 'text', 'posts', 'gallery', 'services', 'about', 'contact', 'team', 'testimonials', 'portfolio', 'buttons']);

const slugs = new Map();

for (const file of patternFiles) {
  const source = read(file);
  const header = source.slice(0, source.indexOf('*/'));

  const title = header.match(/^\s*\*\s*Title:\s*(.+)$/m)?.[1]?.trim();
  const slug = header.match(/^\s*\*\s*Slug:\s*(.+)$/m)?.[1]?.trim();
  const categories = header.match(/^\s*\*\s*Categories:\s*(.+)$/m)?.[1]?.trim();

  if (!title) {
    fail(file, 'pattern header is missing "Title:"');
  }
  if (!slug) {
    fail(file, 'pattern header is missing "Slug:"');
  } else {
    if (!slug.startsWith('supermart-premium/')) {
      fail(file, `pattern slug "${slug}" must be namespaced supermart-premium/…`);
    }
    if (slugs.has(slug)) {
      fail(file, `pattern slug "${slug}" duplicates ${slugs.get(slug)}`);
    }
    slugs.set(slug, file);
  }
  if (!categories) {
    fail(file, 'pattern header is missing "Categories:"');
  } else {
    for (const category of categories.split(',').map((entry) => entry.trim())) {
      if (!themeCategories.has(category) && !coreCategories.has(category)) {
        fail(file, `pattern category "${category}" is not registered`);
      }
    }
  }

  if (!source.includes('esc_html') && !source.includes('esc_attr') && !source.includes('esc_url')) {
    fail(file, 'pattern contains no escaping helper (esc_html/esc_attr/esc_url)');
  }

  const markup = stripPhp(source);
  const hasBlockMarkup = /<!--\s*wp:/.test(markup);
  if (!hasBlockMarkup) {
    fail(file, 'pattern contains no block markup');
  }
}

if (patternFiles.length > 0) {
  pass(`${patternFiles.length} patterns have valid metadata, escaping and block markup`);
}

/* -------------------------------------------------------------------------- */
/* 8. Legacy dependencies                                                     */
/* -------------------------------------------------------------------------- */

const FORBIDDEN = [
  ['jquery', /jquery/i],
  ['wc-cart-fragments', /wc-cart-fragments/i],
  ['document.write', /document\.write\(/i],
];

for (const { file, markup } of documents) {
  for (const [label, pattern] of FORBIDDEN) {
    if (pattern.test(markup)) {
      fail(file, `uses forbidden legacy dependency: ${label}`);
    }
  }
}

pass('no jQuery / wc-cart-fragments / document.write in parts or patterns');

/* -------------------------------------------------------------------------- */
/* 9. Template composition                                                    */
/* -------------------------------------------------------------------------- */

const REQUIRED_TEMPLATES = [
  'index.html',
  'front-page.html',
  'archive-product.html',
  'single-product.html',
  'page-cart.html',
  'page-checkout.html',
  'page.html',
  '404.html',
];

for (const required of REQUIRED_TEMPLATES) {
  if (!templateFiles.includes(`templates/${required}`)) {
    fail('templates/', `required template is missing: ${required}`);
  }
}

// Pattern slugs referenced by templates, resolved from pattern headers.
const patternSlugs = new Set(
  patternFiles
    .map((file) => read(file).slice(0, 400).match(/^\s*\*\s*Slug:\s*(.+)$/m)?.[1]?.trim())
    .filter(Boolean),
);

// Overlays are nested inside parts/header.html — templates must not repeat them.
const HEADER_NESTED_PARTS = new Set(['cart-drawer', 'quick-view']);

for (const file of templateFiles) {
  const markup = read(file);

  const partRefs = [...markup.matchAll(/<!--\s*wp:template-part\s+({[^}]*})\s*\/-->/g)]
    .map((match) => {
      try {
        return JSON.parse(match[1]).slug;
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  if (!partRefs.includes('header')) {
    fail(file, 'does not render the header template part');
  }
  if (!partRefs.includes('footer')) {
    fail(file, 'does not render the footer template part');
  }

  partRefs
    .filter((slug) => HEADER_NESTED_PARTS.has(slug))
    .forEach((slug) =>
      fail(
        file,
        `renders "${slug}" directly, but parts/header.html already nests it (duplicate ids)`,
      ),
    );

  // Skip-link target. Documentation comments may quote `<main>` (this theme's
  // template headers do), so drop non-block comments before counting elements.
  const withoutComments = markup.replace(/<!--(?!\s*\/?wp:)[\s\S]*?-->/g, '');
  const mains = [...withoutComments.matchAll(/<main\b[^>]*>/g)].map((match) => match[0]);

  if (mains.length !== 1) {
    fail(file, `expected exactly one <main> element, found ${mains.length}`);
  } else if (!/\sid="supermart-main"/.test(mains[0])) {
    fail(file, 'the <main> element is missing id="supermart-main" (skip-link target)');
  }

  // Referenced patterns must exist.
  for (const match of markup.matchAll(/<!--\s*wp:pattern\s+({[^}]*})\s*\/-->/g)) {
    let slug;
    try {
      slug = JSON.parse(match[1]).slug;
    } catch {
      fail(file, `pattern reference JSON is invalid: ${match[1]}`);
      continue;
    }

    if (!slug) {
      fail(file, 'pattern reference is missing a slug');
      continue;
    }

    if (!patternSlugs.has(slug)) {
      fail(file, `references unknown pattern "${slug}"`);
    }
  }
}

if (!read('parts/header.html').includes('href="#supermart-main"')) {
  fail('parts/header.html', 'skip link does not target #supermart-main');
}

if (templateFiles.length > 0) {
  pass(`${templateFiles.length} templates: header+footer, single skip target, patterns resolve`);
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */

passes.forEach((message) => console.log(`PASS  ${message}`));

if (failures.length > 0) {
  console.error('');
  failures.forEach((message) => console.error(`FAIL  ${message}`));
  console.error(`\n${failures.length} markup problem(s) found.`);
  process.exit(1);
}

console.log(
  `\nMarkup OK: ${partFiles.length} parts, ${patternFiles.length} patterns, ${templateFiles.length} templates, 0 problems.`,
);
