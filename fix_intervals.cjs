const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

const startBlock = `export async function startAutoTradeLoop() {
  console.log("Starting Auto-Trade Autonomous Loop...");
      
  // Scalp every 5 minutes
  setInterval(scanScalp, 5 * 60 * 1000);
  scanScalp();
  
  // Swing every 10 minutes (offset by 2 minutes to prevent overlapping)
  setTimeout(() => {
    setInterval(scanSwing, 10 * 60 * 1000);
    scanSwing();
  }, 2 * 60 * 1000);

  // Check paper trades periodically (every 5s for accuracy)
  setInterval(checkPaperTrades, 5000); 
}`;

// I will replace from "export async function startAutoTradeLoop() {" to "setInterval(checkPaperTrades, 5000); \n}"
// Wait, I can just find startAutoTradeLoop and replace everything inside it.
code = code.replace(/export async function startAutoTradeLoop\(\) \{[\s\S]*?setInterval\(checkPaperTrades, 5000\);\s*\}/, startBlock);

fs.writeFileSync('server/auto-trade.ts', code);
