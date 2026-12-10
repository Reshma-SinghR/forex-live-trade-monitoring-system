const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

// Update scanSwing to log session info more accurately
code = code.replace(
  /console\.log\("Running Swing market scan\.\.\."\);\n  await logSystemEvent\("Running Swing market scan\.\.\.", "info"\);/,
  `console.log("Running Swing market scan...");
  const now = new Date();
  const utcHour = now.getUTCHours();
  let sessionName = 'Asian';
  if (utcHour >= 7 && utcHour < 12) sessionName = 'London';
  else if (utcHour >= 12 && utcHour < 21) sessionName = 'New York';
  await logSystemEvent(\`System Active: Scanning \${sessionName} Session...\`, "info");`
);

// We want to make sure we show more detailed reasons for rejection.
// Wait, the rejection log already includes: \`Rejected Swing \${pair}: Score \${swingResult.score}/10, Actionable: \${swingResult.isActionable}\`
// Let's include the REASON in the rejection log so they see WHY!
code = code.replace(
  /await logSystemEvent\(\`Rejected Swing \$\{pair\}: Score \$\{swingResult\.score\}\/10, Actionable: \$\{swingResult\.isActionable\}\`, "warn"\);/g,
  `await logSystemEvent(\`Rejected Swing \${pair}: Score \${swingResult.score}/10. Reason: \${swingResult.reason || 'Insufficient confluence'}\`, "warn");`
);

code = code.replace(
  /await logSystemEvent\(\`No valid Swing setup detected for \$\{pair\}\`, "warn"\);/g,
  `await logSystemEvent(\`No valid Swing setup detected for \${pair}. Market structure unclear.\`, "warn");`
);

// Also change "Outside NY session" to be more generic if we are just checking for active trading hours.
code = code.replace(
  /await logSystemEvent\("Outside NY session\. Skipping Swing scan\.", "warn"\);/g,
  `await logSystemEvent("Outside active trading hours. System Idle.", "warn");`
);

fs.writeFileSync('server/auto-trade.ts', code);
