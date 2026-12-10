const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /\} else \{\n            await logSystemEvent\(\`Rejected Scalp \$\{pair\}: Score \$\{scalpResult\.score\}\/10\. Reason: \$\{scalpResult\.reason \|\| 'Insufficient confluence'\}\`, "warn"\);\n        \}/g,
  ""
);

code = code.replace(
  /\} else \{\n            await logSystemEvent\(\`Rejected Swing \$\{pair\}: Score \$\{swingResult\.score\}\/10\. Reason: \$\{swingResult\.reason \|\| 'Insufficient confluence'\}\`, "warn"\);\n        \}/g,
  ""
);

// We should also remove the "No valid Scalp setup detected" spam? No, that happens if scalpResult or score is undefined. Maybe it's fine.
fs.writeFileSync('server/auto-trade.ts', code);
