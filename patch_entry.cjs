const fs = require('fs');
let content = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const regexBull = /entry = fvg\s*\?\s*\(fvg\.top \+ fvg\.bottom\) \/ 2\s*:\s*ob\s*\?\s*\(ob\.high \+ ob\.low\) \/ 2\s*:\s*discount50;/g;

content = content.replace(regexBull, 'entry = lastPrice;');

fs.writeFileSync('lib/adam/brain.ts', content);
