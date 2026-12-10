const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');
content = content.replace(/window\.addEventListener\("unhandledrejection", function\(e\) \{[\s\S]*?\}\);/g, 'window.addEventListener("unhandledrejection", function(e) { console.error("Unhandled Rejection:", e.reason); });');
content = content.replace(/window\.onerror = function\(message, source, lineno, colno, error\) \{[\s\S]*?return true;\s*\};/g, 'window.onerror = function(message, source, lineno, colno, error) { console.error("Global Error:", message); return false; };');
fs.writeFileSync('index.html', content);
