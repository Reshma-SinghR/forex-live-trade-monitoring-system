const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  `            if (!isRejCooldown && scalpResult.score >= 1) {
                await logSystemEvent(\\\`Rejected Scalp \\\${pair} (Score: \\\${scalpResult.score}/10) - \\\${scalpResult.reason || 'Low Confluence'}\\\`, "info");
                // The isCooldownActive function will set the cooldown timestamp so it won't trigger again for 1h
            }`,
  `            if (!isRejCooldown && scalpResult.score >= 1) {
                await logSystemEvent(\`Rejected Scalp \${pair} (Score: \${scalpResult.score}/10) - \${scalpResult.reason || 'Low Confluence'}\`, "info");
                lastSentAlerts.set(\`Scalp_Reject_\${pair}\`, Date.now());
            }`
);

code = code.replace(
  `            if (!isRejCooldown && swingResult.score >= 1) {
                await logSystemEvent(\\\`Rejected Swing \\\${pair} (Score: \\\${swingResult.score}/10) - \\\${swingResult.reason || 'Low Confluence'}\\\`, "info");
            }`,
  `            if (!isRejCooldown && swingResult.score >= 1) {
                await logSystemEvent(\`Rejected Swing \${pair} (Score: \${swingResult.score}/10) - \${swingResult.reason || 'Low Confluence'}\`, "info");
                lastSentAlerts.set(\`Swing_Reject_\${pair}\`, Date.now());
            }`
);

fs.writeFileSync('server/auto-trade.ts', code);
console.log('auto-trade.ts patched with correct cooldown sets');
