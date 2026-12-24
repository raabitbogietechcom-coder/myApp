// Cross-check: theme.json token contract vs app.css references.
import { readFileSync } from 'node:fs';

const theme = JSON.parse(readFileSync('theme.json', 'utf8'));
const css = readFileSync('assets/src/css/app.css', 'utf8');

const errors = [];
const warn = (m) => errors.push(m);

// 1. Color presets: every --wp--preset--color--X referenced in CSS must exist as a slug.
const cssColorRefs = [...css.matchAll(/--wp--preset--color--([a-z0-9-]+)/g)].map((m) => m[1]);
const paletteSlugs = theme.settings.color.palette.map((c) => c.slug);
for (const ref of new Set(cssColorRefs)) {
  if (!paletteSlugs.includes(ref)) warn(`CSS references color preset "${ref}" missing from theme.json palette`);
}
// and every palette color should be usable (no check needed reverse)

// 2. Font families.
const cssFontRefs = [...css.matchAll(/--wp--preset--font-family--([a-z0-9-]+)/g)].map((m) => m[1]);
const fontSlugs = theme.settings.typography.fontFamilies.map((f) => f.slug);
for (const ref of new Set(cssFontRefs)) {
  if (!fontSlugs.includes(ref)) warn(`CSS references font preset "${ref}" missing from theme.json`);
}

// 3. Font sizes referenced by styles must exist.
const cssSizeRefs = [...css.matchAll(/--wp--preset--font-size--([a-z0-9-]+)/g)].map((m) => m[1]);
const sizeSlugs = theme.settings.typography.fontSizes.map((f) => f.slug);
for (const ref of new Set(cssSizeRefs)) {
  if (!sizeSlugs.includes(ref)) warn(`CSS references font size "${ref}" missing from theme.json`);
}
// theme.json's own var() references
const jsonRefs = JSON.stringify(theme).match(/--wp--preset--font-size--([a-z0-9-]+)/g) || [];
for (const r of new Set(jsonRefs)) {
  const slug = r.replace('--wp--preset--font-size--', '');
  if (!sizeSlugs.includes(slug)) warn(`theme.json references font size "${slug}" not defined`);
}

// 4. Custom settings: radius / shadow / glass / spacing keys vs CSS --wp--custom-- refs.
const cssCustomRefs = [...css.matchAll(/--wp--custom--([a-z0-9-]+(?:--[a-z0-9-]+)*)/g)].map((m) => m[1]);
const jsonCustom = theme.settings.custom;
// flatten json custom to kebab paths
const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' && v !== null
      ? flatten(v, `${prefix}${k}--`)
      : [`${prefix}${k}`.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()],
  );
const customKeys = flatten(jsonCustom);
for (const ref of new Set(cssCustomRefs)) {
  if (!customKeys.includes(ref)) warn(`CSS references custom setting "${ref}" not defined in theme.json settings.custom`);
}

// 5. Spacing presets referenced.
const cssSpacingRefs = [...css.matchAll(/--wp--preset--spacing--([0-9]+)/g)].map((m) => m[1]);
const spacingSlugs = theme.settings.spacing.spacingSizes.map((s) => s.slug);
for (const ref of new Set(cssSpacingRefs)) {
  if (!spacingSlugs.includes(ref)) warn(`CSS references spacing preset "${ref}" missing from theme.json`);
}
const jsonSpacing = JSON.stringify(theme).match(/--wp--preset--spacing--([0-9]+)/g) || [];
for (const r of new Set(jsonSpacing)) {
  const slug = r.replace('--wp--preset--spacing--', '');
  if (!spacingSlugs.includes(slug)) warn(`theme.json references spacing "${slug}" not defined`);
}

// 6. Font family names: theme.json must match the @font-face family names in CSS.
// Generic/system stacks (mono, ui-monospace…) intentionally ship no @font-face.
const faceFamilies = [...css.matchAll(/font-family:\s*'([^']+)'/g)].map((m) => m[1]);
const systemFamilies = ['ui-monospace', 'monospace', 'ui-sans-serif', 'system-ui', 'serif', 'sans-serif'];
for (const fam of theme.settings.typography.fontFamilies) {
  const primary = fam.fontFamily.split(',')[0].trim().replace(/^'|'$/g, '');
  if (systemFamilies.includes(primary)) continue;
  if (!faceFamilies.includes(primary)) {
    warn(`theme.json font "${fam.slug}" primary family "${primary}" has no matching @font-face in app.css`);
  }
}

if (errors.length) {
  console.error('CONTRACT ERRORS:');
  errors.forEach((e) => console.error(' - ' + e));
  process.exit(1);
}
console.log(`Contract OK: ${paletteSlugs.length} colors, ${fontSlugs.length} font families, ${sizeSlugs.length} font sizes, ${spacingSlugs.length} spacing presets, custom keys [${customKeys.join(', ')}]`);
