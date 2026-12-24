/**
 * Builds an installable theme ZIP: packages/supermart-premium-<version>.zip
 *
 * The archive holds exactly what WordPress needs at runtime plus the source
 * needed to rebuild assets — never node_modules, .git, the static demo, the
 * preview server, or the local Docker sandbox.
 *
 * Usage:
 *   npm run package                 # build the archive as-is
 *   npm run package -- --bump minor # 1.0.0 -> 1.1.0, then build
 *
 * Bumping matters once the theme is installed on a live site: every redesign
 * gets its own archive name, so "Replace current with uploaded" is unambiguous
 * and you can always fall back to the previous zip from git history.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SLUG = 'supermart-premium';
const ROOT = process.cwd();
/* Staging lives in the gitignored build/ dir; the finished archive is written
   to packages/ so it can be committed and downloaded straight from the repo
   (GitHub release uploads need a host this sandbox cannot reach). */
const BUILD_DIR = join(ROOT, 'build');
const STAGE = join(BUILD_DIR, SLUG);
const OUT_DIR = join(ROOT, 'packages');

const readVersion = () =>
  readFileSync(join(ROOT, 'style.css'), 'utf8').match(/^\s*Version:\s*(.+)$/m)?.[1]?.trim();

let version = readVersion();

if (!version) {
  console.error('Could not read Version from style.css');
  process.exit(1);
}

/* Optional semver bump so each redesign ships under its own filename. */
const argv = process.argv.slice(2);
const bumpFlag = argv.indexOf('--bump');
const bumpKind = bumpFlag > -1 ? argv[bumpFlag + 1] : null;

if (bumpKind) {
  const parts = version.split('.').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    console.error(`Version "${version}" is not major.minor.patch`);
    process.exit(1);
  }
  const [major, minor, patch] = parts;
  const next =
    bumpKind === 'major' ? `${major + 1}.0.0`
    : bumpKind === 'minor' ? `${major}.${minor + 1}.0`
    : bumpKind === 'patch' ? `${major}.${minor}.${patch + 1}`
    : null;

  if (!next) {
    console.error('--bump expects major, minor or patch');
    process.exit(1);
  }

  const stylePath = join(ROOT, 'style.css');
  const pkgPath = join(ROOT, 'package.json');

  writeFileSync(stylePath, readFileSync(stylePath, 'utf8').replace(/^(\s*Version:\s*).+$/m, `$1${next}`));
  writeFileSync(
    pkgPath,
    readFileSync(pkgPath, 'utf8').replace(/"version":\s*"[^"]+"/, `"version": "${next}"`),
  );

  console.log(`  version ${version} -> ${next}`);
  version = next;
}

/* Everything the theme needs — runtime, assets, and rebuild tooling. */
const INCLUDE = [
  'style.css',
  'theme.json',
  'functions.php',
  'screenshot.png',
  'README.md',
  'INSTALL.md',
  'CUSTOMIZING.md',
  'package.json',
  'package-lock.json',
  'vite.config.js',
  'inc',
  'parts',
  'patterns',
  'templates',
  'assets',
];
/* assets/dist/.vite/manifest.json is REQUIRED at runtime (inc/enqueue.php reads
   it), so only true noise is filtered out here. */
const EXCLUDE_NAMES = new Set(['.DS_Store', 'node_modules']);

rmSync(BUILD_DIR, { recursive: true, force: true });
mkdirSync(STAGE, { recursive: true });

for (const entry of INCLUDE) {
  const source = join(ROOT, entry);

  if (!existsSync(source)) {
    console.warn(`skip (missing): ${entry}`);
    continue;
  }

  if (statSync(source).isDirectory()) {
    cpSync(source, join(STAGE, entry), {
      recursive: true,
      filter: (src) => !EXCLUDE_NAMES.has(src.split('/').pop()),
    });
  } else {
    cpSync(source, join(STAGE, entry));
  }

}

/* Vite keeps its manifest inside assets/dist/.vite — the theme reads it. */
const manifest = join(STAGE, 'assets/dist/.vite/manifest.json');
if (!existsSync(manifest)) {
  console.error('assets/dist/.vite/manifest.json is missing — run `npm run build` first.');
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

const zipName = `${SLUG}-${version}.zip`;
const zipPath = join(OUT_DIR, zipName);

rmSync(zipPath, { force: true });
execFileSync('zip', ['-rq', zipPath, SLUG], { cwd: BUILD_DIR });

/* Only the current archive is kept on disk; older ones live in git history. */
for (const stale of readdirSync(OUT_DIR).filter((f) => f.endsWith('.zip') && f !== zipName)) {
  rmSync(join(OUT_DIR, stale), { force: true });
  console.log(`  removed stale ${stale}`);
}

/* Verify the archive is sane before reporting success. */
const listing = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' }).trim().split('\n');
const problems = [];

for (const required of ['style.css', 'theme.json', 'functions.php', 'templates/index.html', 'parts/header.html', 'assets/dist/.vite/manifest.json']) {
  if (!listing.includes(`${SLUG}/${required}`)) problems.push(`missing ${required}`);
}
for (const forbidden of ['node_modules', '.git/', 'demo/', 'preview/', 'local/', 'scripts/']) {
  if (listing.some((line) => line.includes(`${SLUG}/${forbidden}`))) problems.push(`leaked ${forbidden}`);
}

const size = statSync(zipPath).size / 1024 / 1024;

console.log(`\n  ${zipName}`);
console.log(`  ${listing.length} files · ${size.toFixed(2)} MB`);
console.log(`  theme version ${version}\n`);

if (problems.length) {
  console.error(`  ✗ ${problems.join('\n  ✗ ')}`);
  process.exit(1);
}

console.log('  ✓ no node_modules / .git / demo / preview / local / scripts');
console.log('  ✓ style.css, theme.json, parts, templates, Vite manifest present\n');
