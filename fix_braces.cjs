const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

// I will just add the missing function signature for analyze!
// Because look at the file content: it went straight from getStructureBias to "const swingsExec = detectSwings(candlesExec, 8);"
// It is missing the analyze function signature entirely!

const fix = `export function analyze(
  pair: string,
  candlesExec: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  candlesHigher: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  candlesHighest: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }> | null,
  tradeType: 'scalp' | 'swing' = 'scalp'
) {
  let higherBias: 'bull' | 'bear' | 'none' = getStructureBias(candlesHigher);
  let highestBias: 'bull' | 'bear' | 'none' = 'none';
  if (candlesHighest && candlesHighest.length > 0) {
    highestBias = getStructureBias(candlesHighest);
  }
  const swingsExec = detectSwings(candlesExec, 8);`;

code = code.replace(/const swingsExec = detectSwings\(candlesExec, 8\);/m, fix);

fs.writeFileSync('lib/adam/brain.ts', code);
