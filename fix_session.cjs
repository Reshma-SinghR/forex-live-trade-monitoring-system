const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

code = code.replace(
  /function isTradingSession\(\) \{[\s\S]*?return false;\n\}/,
  `function isTradingSession() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const istOffset = 5.5 * 60 * 60000;
  const istTime = new Date(utcMs + istOffset);
  
  const day = istTime.getDay();
  if (day === 0 || day === 6) return false; // Skip weekends
  
  const istHour = istTime.getHours();
  // Active trading hours in IST (e.g. 8:00 AM to 11:00 PM)
  if (istHour >= 8 && istHour < 23) {
    return true;
  }
  return false;
}`
);

fs.writeFileSync('server/auto-trade.ts', code);
