const fs = require('fs');

let code = fs.readFileSync('server.ts', 'utf8');

// Remove Oanda block
code = code.replace(/\/\/\s*Proxy to OANDA[\s\S]*?\/\/ Proxy for OANDA Streaming API to bypass CORS[\s\S]*?res\.status\(500\)\.json\(\{ error: err\.message \}\);\n\s*\}\n\s*\}\);/g, '');

fs.writeFileSync('server.ts', code);
