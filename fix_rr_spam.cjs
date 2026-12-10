const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /            if \(rr < 1\.0\) \{\n                await logSystemEvent\(\`Rejected Scalp \$\{pair\}: RR too low \(\$\{rr\.toFixed\(2\)\}\)\`, "warn"\);\n                continue;\n            \}/g,
  `            if (rr < 1.0) {\n                await logSystemEvent(\`Rejected Scalp \${pair}: RR too low (\${rr.toFixed(2)})\`, "warn");\n                lastSentAlerts.set(\`Scalp_\${pair}\`, Date.now());\n                continue;\n            }`
);

code = code.replace(
  /            if \(rr < 1\.0\) \{\n                await logSystemEvent\(\`Rejected Swing \$\{pair\}: RR too low \(\$\{rr\.toFixed\(2\)\}\)\`, "warn"\);\n                continue;\n            \}/g,
  `            if (rr < 1.0) {\n                await logSystemEvent(\`Rejected Swing \${pair}: RR too low (\${rr.toFixed(2)})\`, "warn");\n                lastSentAlerts.set(\`Swing_\${pair}\`, Date.now());\n                continue;\n            }`
);

fs.writeFileSync('server/auto-trade.ts', code);
