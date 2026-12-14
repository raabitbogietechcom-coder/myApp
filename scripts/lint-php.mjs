// PHP syntax lint using php-parser (no PHP binary available in sandbox).
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import Parser from 'php-parser';

const parser = new Parser.Engine({ parser: { php8: true, suppressErrors: false }, ast: { withPositions: true } });

const files = execSync('find . -name "*.php" -not -path "./node_modules/*"', { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter(Boolean);

let failed = 0;
for (const file of files) {
  const code = readFileSync(file, 'utf8');
  try {
    parser.parseCode(code, file);
    console.log(`OK   ${file}`);
  } catch (err) {
    failed++;
    console.error(`FAIL ${file}: ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
