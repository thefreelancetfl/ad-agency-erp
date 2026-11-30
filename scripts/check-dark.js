const fs = require('fs');
const code = fs.readFileSync('node_modules/tailwindcss/dist/lib.js', 'utf8');
let idx = 0;
while ((idx = code.indexOf('"dark"', idx)) !== -1) {
  console.log('--- FOUND AT ' + idx + ' ---');
  console.log(code.substring(idx - 100, idx + 200));
  idx += 6;
  if (idx > 500000) break;
}
