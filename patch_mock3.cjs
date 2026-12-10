const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/if \(\!livePrice\) continue;/g,
`if (!livePrice) continue;
console.log("Passed livePrice check:", livePrice);
`
);

content = content.replace(
/const isCooldown = await isCooldownActive\(pair, 'Swing', swingCooldown\);/g,
`console.log("Checking cooldown...");
const isCooldown = await isCooldownActive(pair, 'Swing', swingCooldown);
console.log("Cooldown result:", isCooldown);`
);

fs.writeFileSync('server/auto-trade.ts', content);
