const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/const data = await response\.json\(\);\n\s*return \(data\.candles \|\| \[\]\)/,
`const data = await response.json();
  if (data.errorMessage) console.error("OANDA Error:", data.errorMessage);
  return (data.candles || [])`
);

fs.writeFileSync('server/auto-trade.ts', content);
