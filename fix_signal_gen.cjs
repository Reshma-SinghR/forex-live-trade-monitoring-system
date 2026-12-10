const fs = require('fs');
let code = fs.readFileSync('components/SignalGeneratorView.tsx', 'utf-8');

code = code.replace(/Live paper trading and system execution logs/, "Backend scanning and signal generation logs");

code = code.replace(
  /logs\[0\]\.message\.includes\('Scanning'\)/,
  "((logs[0].message.includes('Scanning') || logs[0].message.includes('Running')))"
);

fs.writeFileSync('components/SignalGeneratorView.tsx', code);
