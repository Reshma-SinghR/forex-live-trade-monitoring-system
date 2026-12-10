const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(/scalpResult\.score === 10/g, 'scalpResult.score >= 8');
code = code.replace(/swingResult\.score === 10/g, 'swingResult.score >= 8');

fs.writeFileSync('server/auto-trade.ts', code);
