const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

// 1. Remove fetchLivePrice mock
content = content.replace(
/  \/\/ FALLBACK FOR OANDA 401 ERRORS\n  console\.log\("Falling back to mocked live price for " \+ pair\);\n  return 1\.05500;/g,
  "  return null;"
);

// 2. Remove swingResult mock
content = content.replace(
/      \/\/ MOCK FALLBACK for 401 OANDA ERRORS[\s\S]*?\} else if \(swingExec\.length === 0\) \{[\s\S]*?\}\n/m,
  ""
);

// 3. Remove passed livePrice check logs
content = content.replace(/console\.log\("Passed livePrice check:", livePrice\);\n/g, "");

// 4. Remove cooldown logs
content = content.replace(/console\.log\("Checking cooldown\.\.\."\);\n/g, "");
content = content.replace(/console\.log\("Cooldown result:", isCooldown\);\n/g, "");

fs.writeFileSync('server/auto-trade.ts', content);
