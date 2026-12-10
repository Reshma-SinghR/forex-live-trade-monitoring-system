const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

const scalpMatch = `      if (scalpResult && scalpResult.score !== undefined) {
        if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {`;

const scalpReplacement = `      if (scalpResult && scalpResult.score !== undefined) {
        if (!scalpResult.isActionable || (scalpResult.score || 0) < 9) {
            // Rejection logging with 1h cooldown
            const rejCooldown = 1 * 60 * 60 * 1000;
            const isRejCooldown = await isCooldownActive(pair, 'Scalp_Reject', rejCooldown);
            if (!isRejCooldown && scalpResult.score >= 1) {
                await logSystemEvent(\`Rejected Scalp \${pair} (Score: \${scalpResult.score}/10) - \${scalpResult.reason || 'Low Confluence'}\`, "info");
                // The isCooldownActive function will set the cooldown timestamp so it won't trigger again for 1h
            }
        } else if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {`;

const swingMatch = `      if (swingResult && swingResult.score !== undefined) {
        if (swingResult.isActionable && (swingResult.score || 0) >= 9) {`;

const swingReplacement = `      if (swingResult && swingResult.score !== undefined) {
        if (!swingResult.isActionable || (swingResult.score || 0) < 9) {
            // Rejection logging with 1h cooldown
            const rejCooldown = 2 * 60 * 60 * 1000;
            const isRejCooldown = await isCooldownActive(pair, 'Swing_Reject', rejCooldown);
            if (!isRejCooldown && swingResult.score >= 1) {
                await logSystemEvent(\`Rejected Swing \${pair} (Score: \${swingResult.score}/10) - \${swingResult.reason || 'Low Confluence'}\`, "info");
            }
        } else if (swingResult.isActionable && (swingResult.score || 0) >= 9) {`;

code = code.replace(scalpMatch, scalpReplacement);
code = code.replace(swingMatch, swingReplacement);

fs.writeFileSync('server/auto-trade.ts', code);
console.log('auto-trade.ts patched with rejection logging');
