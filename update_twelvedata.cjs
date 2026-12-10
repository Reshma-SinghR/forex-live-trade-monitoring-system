const fs = require('fs');
const file = 'components/StageTwoNeuralView.tsx';
let content = fs.readFileSync(file, 'utf-8');
content = content.replace(/https:\/\/api\.twelvedata\.com/g, '/api/twelvedata');
fs.writeFileSync(file, content);
