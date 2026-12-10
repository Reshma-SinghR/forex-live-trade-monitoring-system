const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');
indexHtml = indexHtml.replace(/bg-\[#09090b\]/g, 'bg-[#f8fafc]');
indexHtml = indexHtml.replace(/text-slate-100/g, 'text-slate-900');
fs.writeFileSync('index.html', indexHtml);

let appCss = fs.readFileSync('index.css', 'utf8');
appCss = appCss.replace(/background-color: #000000;/g, 'background-color: #f8fafc;');
appCss = appCss.replace(/color: #f8fafc;/g, 'color: #0f172a;');
fs.writeFileSync('index.css', appCss);

// Force all text-white and text-zinc-400 to darker colors globally via CSS?
// Better to just add a CSS filter if they just want it instantly, but inversion looks bad for colors.
