const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
  /export async function scanMarkets\(\) \{[\s\S]*?\n\}/,
  `export async function scanMarkets() {
    await scanScalp();
    await scanSwing();
}`
);

fs.writeFileSync('server/auto-trade.ts', content);
