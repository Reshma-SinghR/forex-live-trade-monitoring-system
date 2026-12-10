const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Replace Scalp
code = code.replace(
  /let tradeExecuted = false; \/\/ Automation for prop firm execution disabled per user request\n\s*\/\/ try \{\n\s*\/\/    const res = await executeInternalPaperTrade\(pair, scalpResult.direction!, scalpResult.entry!, scalpResult.sl!, scalpResult.tp1!, 'Scalp', scalpResult.score\);\n\s*\/\/    if \(res\) tradeExecuted = true;\n\s*\/\/ \} catch \(err\) \{\n\s*\/\/    console.error\('Failed paper trade execution:', err\);\n\s*\/\/ \}/g,
  `let tradeExecuted = false;
            try {
               const res = await executeInternalPaperTrade(pair, scalpResult.direction!, scalpResult.entry!, scalpResult.sl!, scalpResult.tp1!, 'Scalp', scalpResult.score);
               if (res) tradeExecuted = true;
            } catch (err) {
               console.error('Failed paper trade execution:', err);
            }`
);

// Replace Swing
code = code.replace(
  /let tradeExecuted = false; \/\/ Automation for prop firm execution disabled per user request\n\s*\/\/ try \{\n\s*\/\/    const res = await executeInternalPaperTrade\(pair, swingResult.direction!, swingResult.entry!, swingResult.sl!, swingResult.tp1!, 'Swing', swingResult.score\);\n\s*\/\/    if \(res\) tradeExecuted = true;\n\s*\/\/ \} catch \(err\) \{\n\s*\/\/    console.error\('Failed paper trade execution:', err\);\n\s*\/\/ \}/g,
  `let tradeExecuted = false;
            try {
               const res = await executeInternalPaperTrade(pair, swingResult.direction!, swingResult.entry!, swingResult.sl!, swingResult.tp1!, 'Swing', swingResult.score);
               if (res) tradeExecuted = true;
            } catch (err) {
               console.error('Failed paper trade execution:', err);
            }`
);

fs.writeFileSync('server/auto-trade.ts', code);
console.log("Automation enabled.");
