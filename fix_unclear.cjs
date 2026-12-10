const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /\} else \{\n          await logSystemEvent\(\`No valid Scalp setup detected for \$\{pair\}\. Market structure unclear\.\`, "warn"\);\n      \}/g,
  ""
);

code = code.replace(
  /\} else \{\n          await logSystemEvent\(\`No valid Swing setup detected for \$\{pair\}\. Market structure unclear\.\`, "warn"\);\n      \}/g,
  ""
);

fs.writeFileSync('server/auto-trade.ts', code);
