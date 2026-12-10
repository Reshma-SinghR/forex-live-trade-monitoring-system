const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

const regex = /export async function startAutoTradeLoop\(\) \{[\s\S]*?\n\}/;
content = content.replace(regex, `export async function startAutoTradeLoop() {
  console.log("Starting Auto-Trade Autonomous Loop...");
  
  // Scalp every 5 minutes
  setInterval(scanScalp, 5 * 60 * 1000);
  scanScalp();
  
  // Swing every 10 minutes
  setInterval(scanSwing, 10 * 60 * 1000);
  scanSwing();
}`);

fs.writeFileSync('server/auto-trade.ts', content);
