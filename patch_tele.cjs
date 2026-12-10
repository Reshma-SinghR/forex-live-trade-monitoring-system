const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/const \{ db \} = await import\('\.\.\/lib\/firebase'\);\n\s*const \{ collection, addDoc \} = await import\('firebase\/firestore'\);\n\s*await addDoc\(collection\(db, 'telegram_logs'\), \{[\s\S]*?\}\);/m,
`console.log("Sent Telegram message successfully!");`
);

fs.writeFileSync('server/auto-trade.ts', content);
