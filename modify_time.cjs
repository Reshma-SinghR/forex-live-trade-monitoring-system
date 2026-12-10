const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /if \(timeInMins >= 750 \|\| timeInMins <= 150\) \{/,
  'if (timeInMins >= 810 || timeInMins <= 150) { // 1:30 PM IST to 2:30 AM IST'
);

fs.writeFileSync('server/auto-trade.ts', code);
