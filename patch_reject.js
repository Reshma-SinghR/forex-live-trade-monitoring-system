const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

const scalpCheck = `      if (scalpResult && scalpResult.score !== undefined) {
        if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Scalp setup for \${pair} (Score: \${scalpResult.score}/10)\`, "success");`;

const scalpReplace = `      if (scalpResult && scalpResult.score !== undefined) {
        if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Scalp setup for \${pair} (Score: \${scalpResult.score}/10)\`, "success");`;
            
const swingCheck = `      if (swingResult && swingResult.score !== undefined) {
        if (swingResult.isActionable && (swingResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Swing setup for \${pair} (Score: \${swingResult.score}/10)\`, "success");`;

const regexScalp = /if \(scalpResult\.isActionable && \(scalpResult\.score \|\| 0\) >= 9\) \{/g;
const regexSwing = /if \(swingResult\.isActionable && \(swingResult\.score \|\| 0\) >= 9\) \{/g;

// Instead of regexes that might break the whole block, I will replace the end of the scalp/swing block with the else clause.
// Let's find the specific block structure.
