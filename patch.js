const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

// Replace detectBOS
code = code.replace(/export function detectBOS[\s\S]*?return breaks;\n\}/, `export function detectBOS(
  swings: ReturnType<typeof detectSwings>,
  direction: 'bull' | 'bear'
): Array<{ dir: 'bull' | 'bear'; i: number; time: string }> {
  const breaks: Array<{ dir: 'bull' | 'bear'; i: number; time: string }> = [];
  const arr = direction === 'bull' ? swings.highs : swings.lows;
  if (arr.length < 2) return breaks;

  let last = arr[0];
  for (let i = 1; i < arr.length; i++) {
    const current = arr[i];
    if (
      (direction === 'bull' && current.price > last.price) ||
      (direction === 'bear' && current.price < last.price)
    ) {
      breaks.push({ dir: direction, i: current.i, time: current.time });
      last = current;
    }
  }

  return breaks;
}`);

// Wait, I want to rewrite detectBOS entirely to be better. But let's first fix analyze.
