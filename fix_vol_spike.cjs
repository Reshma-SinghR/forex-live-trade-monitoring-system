const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

if (code.includes('const hasAdamEve = detectAdamEve(swingsExec, direction, tick * 5);')) {
  code = code.replace(
    'const hasAdamEve = detectAdamEve(swingsExec, direction, tick * 5);',
    'const hasAdamEve = detectAdamEve(swingsExec, direction, tick * 5);\n  const hasVolumeSpike = volSpk;'
  );
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log("Fixed volume spike");
}
