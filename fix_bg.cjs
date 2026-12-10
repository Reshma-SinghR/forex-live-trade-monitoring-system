const fs = require('fs');
let appContent = fs.readFileSync('App.tsx', 'utf8');
appContent = appContent.replace(/bg-black/g, 'bg-[#09090b]');
fs.writeFileSync('App.tsx', appContent);

let indexContent = fs.readFileSync('index.html', 'utf8');
indexContent = indexContent.replace(/bg-\[#000000\]/g, 'bg-[#09090b]');
fs.writeFileSync('index.html', indexContent);
