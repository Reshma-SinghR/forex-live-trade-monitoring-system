const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Reduce cooldowns
code = code.replace(/const scalpCooldown = 2 \* 60 \* 60 \* 1000;/g, "const scalpCooldown = 5 * 60 * 1000; // 5m for testing");
code = code.replace(/const rejCooldown = 1 \* 60 \* 60 \* 1000;/g, "const rejCooldown = 5 * 60 * 1000; // 5m for testing");
code = code.replace(/const rejCooldown = 2 \* 60 \* 60 \* 1000;/g, "const rejCooldown = 5 * 60 * 1000; // 5m for testing");
code = code.replace(/const swingCooldown = 12 \* 60 \* 60 \* 1000;/g, "const swingCooldown = 5 * 60 * 1000; // 5m for testing");

fs.writeFileSync('server/auto-trade.ts', code);
console.log('patched cooldowns');
