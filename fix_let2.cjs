const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf-8');

code = code.replace(/  let higherBias: 'bull' \| 'bear' \| 'none' = getEMABias\(candlesHigher\);\n\n  let highestBias: 'bull' \| 'bear' \| 'none' = 'none';\n  if \(candlesHighest\) \{\n    highestBias = getEMABias\(candlesHighest\);\n  \}\n/g, function(match, offset, string) {
    if (offset > 4000) return match; // Keep the second one if we need to? Wait, actually we can just delete the first one.
    return '';
});

// Actually let's just do an exact match of the first declaration
const lines = code.split('\n');
let newLines = [];
let foundFirst = false;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("let higherBias: 'bull' | 'bear' | 'none' = getEMABias(candlesHigher);")) {
     if (!foundFirst) {
        foundFirst = true; // Skip this one
        continue; 
     }
  }
  if (lines[i].includes("let highestBias: 'bull' | 'bear' | 'none' = 'none';")) {
     // Skip this and the next 3 lines if it's the first time
     // Let's just do it simpler:
  }
}
