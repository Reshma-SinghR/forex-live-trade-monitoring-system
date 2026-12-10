const fs = require('fs');

let code = fs.readFileSync('components/DashboardView.tsx', 'utf8');

code = code.replace(/RordinLiveFeed/g, 'DiagnosticFeed');
code = code.replace(/Rordin Protocol/ig, 'Diagnostic Protocol');
code = code.replace(/RORDIN LIVE FEED/ig, 'DIAGNOSTIC LIVE FEED');
code = code.replace(/Rordin/ig, 'Diagnostic');
code = code.replace(/Alpha/ig, 'Primary');

fs.writeFileSync('components/DashboardView.tsx', code);
