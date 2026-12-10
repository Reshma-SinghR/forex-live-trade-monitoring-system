const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf-8');

code = code.replace(/const colors = \['text-yellow-400', 'text-blue-400', 'text-rose-400', 'text-orange-400', 'text-cyan-400', 'text-emerald-400', 'text-purple-400'\];/, "const colors = ['amber', 'blue', 'rose', 'orange', 'cyan', 'emerald', 'indigo'];");

fs.writeFileSync('App.tsx', code);
