const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

// NY Session is 8:00 AM to 5:00 PM EST, which is 12:00 to 21:00 or 13:00 to 22:00 UTC depending on DST. Let's just use 12:00 to 21:00 as a rough EST window.
// And 9/10 filter:
code = code.replace(/if \(scalpResult\.isActionable\) \{/g, 'if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {');
code = code.replace(/if \(swingResult\.isActionable\) \{/g, 'if (swingResult.isActionable && (swingResult.score || 0) >= 9) {');

fs.writeFileSync('server/auto-trade.ts', code);
