const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/const data = await res\.json\(\);\n\s*if \(\!data\.ok\) console\.error\("Telegram API Error:", data, "Text:", text\);/m,
`const data = await res.json();
    if (!data.ok) console.error("Telegram API Error:", data, "Text:", text);
    else console.log("Successfully sent Telegram message:", text.replace(/\\n/g, " "));`
);

fs.writeFileSync('server/auto-trade.ts', content);
