const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

const regex = /export async function sendTelegramMessage[\s\S]*?\} catch \(error\) \{[\s\S]*?\}\n\}/;
content = content.replace(regex, `export async function sendTelegramMessage(text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.Tele || process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.log('Telegram not configured, skipping notification:', text);
    return;
  }
  try {
    const url = \`https://api.telegram.org/bot\${botToken}/sendMessage\`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML'
      })
    });
    const data = await res.json();
    if (!data.ok) console.error("Telegram API Error:", data, "Text:", text);
    else console.log("Successfully sent Telegram message!");
  } catch (error) {
    console.error("Error sending Telegram message", error);
  }
}`);

fs.writeFileSync('server/auto-trade.ts', content);
