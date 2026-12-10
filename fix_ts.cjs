const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/swingResult = \{ isActionable: false, score: 0 \};/g,
`swingResult = { pair, isActionable: false, score: 0, reason: '', direction: 'bull', entry: 0, sl: 0, tp1: 0, tp2: 0, time: '', isDiamond: false };`
);

fs.writeFileSync('server/auto-trade.ts', content);
