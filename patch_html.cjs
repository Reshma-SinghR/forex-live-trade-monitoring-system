const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
  /window\.addEventListener\("unhandledrejection", function\(e\) \{[\s\S]*?\}\);/m,
  `window.addEventListener("unhandledrejection", function(e) { console.error("Unhandled Rejection:", e.reason); });`
);
fs.writeFileSync('index.html', html);
