const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const regex = /\/\/ Safety constraints to ensure limit orders are logically valid[\s\S]*?let isDiamond = false;/;
const replacement = `// Validate logic instead of fabricating coordinates
  if (direction === 'bull') {
    if (sl >= entry || tp1 <= entry) {
      score = 2;
      reasons.push('Invalid logical coordinates (SL >= Entry or TP <= Entry)');
    }
  } else {
    if (sl <= entry || tp1 >= entry) {
      score = 2;
      reasons.push('Invalid logical coordinates (SL <= Entry or TP >= Entry)');
    }
  }
  
  let isDiamond = false;`;

code = code.replace(regex, replacement);
fs.writeFileSync('lib/adam/brain.ts', code);
console.log('patched safety logic');
