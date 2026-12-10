const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /\/\/ The isCooldownActive function will set the cooldown timestamp so it won't trigger again for 1h/g,
  "lastSentAlerts.set(`Scalp_Reject_${pair}`, Date.now());"
);

code = code.replace(
  /await logSystemEvent\(\`Rejected Swing \$\{pair\} \(Score: \$\{swingResult\.score\}\/10\) \- \$\{swingResult\.reason \|\| 'Low Confluence'\}\`, "info"\);\n            \}/g,
  `await logSystemEvent(\`Rejected Swing \${pair} (Score: \${swingResult.score}/10) - \${swingResult.reason || 'Low Confluence'}\`, "info");\n                lastSentAlerts.set(\`Swing_Reject_\${pair}\`, Date.now());\n            }`
);

fs.writeFileSync('server/auto-trade.ts', code);
console.log('patched');
