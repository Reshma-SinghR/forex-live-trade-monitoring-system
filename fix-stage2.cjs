const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// Replace setInterval with generic empty or comment it out.
code = code.replace(/const interval = setInterval/g, '// const interval = setInterval');
code = code.replace(/const newsTimer = setInterval/g, '// const newsTimer = setInterval');
code = code.replace(/const macroTimer = setInterval/g, '// const macroTimer = setInterval');
code = code.replace(/const syncInterval = setInterval/g, '// const syncInterval = setInterval');

// Disable the clearing since we commented out the declarations
code = code.replace(/return \(\) => clearInterval/g, '// return () => clearInterval');

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Done');
