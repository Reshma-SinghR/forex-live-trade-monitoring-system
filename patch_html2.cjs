const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
  /window\.onerror = function\(message, source, lineno, colno, error\) \{[\s\S]*?return false;\s*\};/m,
  `window.onerror = function(message, source, lineno, colno, error) {
        console.error('Global Error:', message, error);
        return false;
      };`
);
fs.writeFileSync('index.html', html);
