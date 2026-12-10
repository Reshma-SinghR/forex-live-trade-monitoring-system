#!/bin/bash
cat << 'NODE_EOF' > modify_trade.cjs
const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

// For Scalp, don't execute paper trade at all, or only for 10?
// "the auto prop firm trade it shoul only get executed the 10 of 10 setup of swing"
// So Scalp shouldn't execute paper trades AT ALL?
// Let's modify Scalp to just send signals, no executeInternalPaperTrade.
code = code.replace(
  /await executeInternalPaperTrade\(pair, scalpResult\.direction!, scalpResult\.entry!, scalpResult\.sl!, scalpResult\.tp1!, 'Scalp', scalpResult\.score\);/g,
  `// await executeInternalPaperTrade(pair, scalpResult.direction!, scalpResult.entry!, scalpResult.sl!, scalpResult.tp1!, 'Scalp', scalpResult.score); // Disabled per user request`
);

// Also change scalp score condition back to 10? Or maybe >= 8 for signals?
// Let's keep signals for >= 8 for both, but only execute Swing if score === 10.
// Wait, user said "the auto prop firm trade it shoul only get executed the 10 of 10 setup of swing"
code = code.replace(
  /await executeInternalPaperTrade\(pair, swingResult\.direction!, swingResult\.entry!, swingResult\.sl!, swingResult\.tp1!, 'Swing', swingResult\.score\);/g,
  `if (swingResult.score === 10) {\n          await executeInternalPaperTrade(pair, swingResult.direction!, swingResult.entry!, swingResult.sl!, swingResult.tp1!, 'Swing', swingResult.score);\n        }`
);

fs.writeFileSync('server/auto-trade.ts', code);
NODE_EOF

node modify_trade.cjs
