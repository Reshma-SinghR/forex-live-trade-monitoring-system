const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(
  /let direction: 'bull' \| 'bear' \| null = null;[\s\S]*?bosIdx = lastBear.i;\n  }/,
  `let direction: 'bull' | 'bear' | null = getEMABias(candlesExec);
  if (direction === 'none') direction = null;
  let bosIdx: number | null = null;
  if (direction === 'bull' && lastBull) bosIdx = lastBull.i;
  if (direction === 'bear' && lastBear) bosIdx = lastBear.i;`
);

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('patched exec direction');
