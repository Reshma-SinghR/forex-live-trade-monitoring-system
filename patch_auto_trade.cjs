const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Update startAutoTradeLoop
content = content.replace(/export async function startAutoTradeLoop\(\) \{[\s\S]*?\}\n/m, 
`export async function startAutoTradeLoop() {
  console.log("Starting Auto-Trade Autonomous Loop...");
      
  // Swing every 10 minutes
  setInterval(scanSwing, 10 * 60 * 1000);
  scanSwing();
}
`);

// Update sendTelegramMessage
content = content.replace(/export async function sendTelegramMessage\(text: string\) \{[\s\S]*?const botToken = process\.env\.TELEGRAM_BOT_TOKEN;/m, 
`export async function sendTelegramMessage(text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;`);

fs.writeFileSync('server/auto-trade.ts', content);
