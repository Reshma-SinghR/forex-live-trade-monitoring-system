const fs = require('fs');
let code = fs.readFileSync('components/DashboardView.tsx', 'utf8');

code = code.replace(/STEALTH PROTOCOL/g, 'STEALTH SYSTEM');
code = code.replace(/Diagnostic Protocol/g, 'Diagnostic System');
code = code.replace(/Market protocols/g, 'Market systems');

fs.writeFileSync('components/DashboardView.tsx', code);
