const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// Replace standard intervals to avoid the syntax error by commenting out the setLivePrice etc., or deleting the block.
// Honestly, a better way is to parse or just replace the specific sections.

code = code.replace(/\/\/ const interval = setInterval[\s\S]*?}, 4000\);.*?/g, '');
code = code.replace(/\/\/ const newsTimer = setInterval[\s\S]*?15000\);\n/g, '');
code = code.replace(/\/\/ const macroTimer = setInterval[\s\S]*?4000\);\n/g, '');
code = code.replace(/\/\/ const syncInterval = setInterval[\s\S]*?10000\);\n/g, '');


fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
