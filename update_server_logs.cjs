const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

// For scalp scan
code = code.replace(
  /if \(scalpResult && scalpResult\.score !== undefined\) \{\n        if \(scalpResult\.isActionable && \(scalpResult\.score \|\| 0\) >= 9\) \{/,
  `if (scalpResult && scalpResult.score !== undefined) {
        if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Scalp setup for \${pair} (Score: \${scalpResult.score}/10)\`, "success");`
);

code = code.replace(
  /await sendTelegramMessage\(resultsMsg\);\n        \}\n      \}/,
  `await sendTelegramMessage(resultsMsg);
        } else {
            await logSystemEvent(\`Rejected Scalp \${pair}: Score \${scalpResult.score}/10, Actionable: \${scalpResult.isActionable}\`, "warn");
        }
      } else {
          await logSystemEvent(\`No valid Scalp setup detected for \${pair}\`, "warn");
      }`
);

// For swing scan
code = code.replace(
  /if \(swingResult && swingResult\.score !== undefined\) \{\n        if \(swingResult\.isActionable && \(swingResult\.score \|\| 0\) >= 9\) \{/,
  `if (swingResult && swingResult.score !== undefined) {
        if (swingResult.isActionable && (swingResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Swing setup for \${pair} (Score: \${swingResult.score}/10)\`, "success");`
);

code = code.replace(
  /await sendTelegramMessage\(resultsMsg\);\n        \}\n      \}/g,
  `await sendTelegramMessage(resultsMsg);
        } else {
            await logSystemEvent(\`Rejected Swing \${pair}: Score \${swingResult.score}/10, Actionable: \${swingResult.isActionable}\`, "warn");
        }
      } else {
          await logSystemEvent(\`No valid Swing setup detected for \${pair}\`, "warn");
      }`
);


fs.writeFileSync('server/auto-trade.ts', code);
