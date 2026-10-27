import fs from 'fs';
import path from 'path';

const FORBIDDEN = [
  new RegExp('easy' + 'brain', 'i'),
  new RegExp('fair' + 'fax', 'i'),
  new RegExp('ebr' + 'packer', 'i'),
  new RegExp('oak' + 'ever', 'i'),
  new RegExp('853a19' + 'fad42061fa', 'i'),
  new RegExp('1e91f2' + '2c7fa9fd74', 'i'),
  new RegExp('5efe6b' + 'd333a1f25f', 'i'),
];

const hits = [];

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['build', 'node_modules', '.gradle', '.gradle-transforms', '.gradle-tmp', 'dist', '.git'].includes(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(p);
    } else if (/\.(kt|ts|js|mjs|sql|xml|gradle|md|json|yaml|html|ps1)$/i.test(entry.name)) {
      const txt = fs.readFileSync(p, 'utf8');
      for (const rx of FORBIDDEN) {
        if (rx.test(txt)) {
          hits.push({ file: p, pattern: rx.toString() });
        }
      }
    }
  }
}

scan(path.resolve(process.cwd(), 'CONVERT'));
console.log(`[NextAI Brand Cleanliness Audit] Forbidden String Hits in CONVERT/: ${hits.length}`);
if (hits.length > 0) {
  console.error(hits);
  process.exit(1);
}
