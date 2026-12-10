const fs = require('fs');
let content = fs.readFileSync('lib/adam/brain.ts', 'utf8');

content = content.replace(
  /entry = lastPrice;/g,
  `entry = fvg
      ? (fvg.top + fvg.bottom) / 2
      : ob
      ? (ob.high + ob.low) / 2
      : discount50;`
);

fs.writeFileSync('lib/adam/brain.ts', content);
