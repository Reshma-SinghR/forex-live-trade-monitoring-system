const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

const scalpFind = `if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {`;
const scalpReplace = `if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {`;
// We will replace the condition to handle the else properly

code = code.replace(
  /if \(scalpResult\.isActionable && \(scalpResult\.score \|\| 0\) >= 9\) \{/g,
  `if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {`
);

// We need to inject the rejection logic before or after. Let's just find the closing bracket of the actionable check.
// Better to just rewrite the if/else for scalpResult.score.
