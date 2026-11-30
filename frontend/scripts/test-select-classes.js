import fs from 'fs';
import path from 'path';

function walkFrontendSrc(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === 'assets' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFrontendSrc(full));
    } else if (entry.isFile() && /\.(js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const srcFiles = walkFrontendSrc(path.resolve('src'));
let selectCount = 0;
let classCount = 0;
for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  selectCount += (content.match(/<select/g) || []).length;
  classCount += (content.match(/<select[^>]*className=[`'"]text-input[`'"]/g) || []).length;
}
if (selectCount !== classCount) {
  console.error(`REGRESSION: Found ${selectCount} <select> tags but only ${classCount} have className="text-input".`);
  process.exit(1);
}
console.log('OK');
