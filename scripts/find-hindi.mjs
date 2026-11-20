import fs from 'fs';
import path from 'path';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (/\.(ts|tsx|js|mjs)$/.test(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walk('./src');
const devanagariRegex = /[\u0900-\u097F]/;
let count = 0;

for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (devanagariRegex.test(line)) {
      console.log(`${f}:${idx + 1}: ${line.trim()}`);
      count++;
    }
  });
}

console.log(`Total Hindi lines found: ${count}`);
