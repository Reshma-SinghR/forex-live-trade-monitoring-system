const fs = require('fs');
const { execSync } = require('child_process');

try {
  execSync('npx tsc --noEmit > tsc_errors.txt', { stdio: 'pipe' });
} catch (e) {
  // tsc exits with 2 when there are errors
  fs.writeFileSync('tsc_errors.txt', e.stdout.toString());
}

const errors = fs.readFileSync('tsc_errors.txt', 'utf8').split('\n');
const fileFixes = {};

errors.forEach(line => {
  const match = line.match(/^([^:]+\.tsx?)\((\d+),\d+\): error TS1005:/);
  if (match) {
    const file = match[1];
    const lineNum = parseInt(match[2], 10);
    if (!fileFixes[file]) fileFixes[file] = new Set();
    fileFixes[file].add(lineNum - 1); // We'll insert `});\n` before the offending line.
  }
});

for (const file of Object.keys(fileFixes)) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const fixLines = Array.from(fileFixes[file]).sort((a, b) => b - a); // Reverse order
  
  fixLines.forEach(lNum => {
    // line is 0-indexed in array: lNum - 1
    const idx = Math.max(0, lNum - 1);
    lines[idx] = lines[idx] + '\n});';
  });
  
  fs.writeFileSync(file, lines.join('\n'));
}

console.log('Applied tsc bracket fixes');
