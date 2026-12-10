#!/bin/bash
cat << 'NODE_EOF' > modify_trades.cjs
const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /await addDoc\(collection\(db, "trades"\), \{\n\s*pnl: finalPnl,\n\s*balanceAfter: 5000 \+ finalPnl,\n\s*date: new Date\(\)\.toLocaleTimeString\(\),\n\s*createdAt: new Date\(\)\.toISOString\(\)\n\s*\}\);/,
  `await addDoc(collection(db, "trades"), {\n            pnl: finalPnl,\n            date: new Date().toLocaleTimeString(),\n            createdAt: new Date().toISOString(),\n            type: t.type || 'Scalp'\n          });`
);

fs.writeFileSync('server/auto-trade.ts', code);
NODE_EOF

node modify_trades.cjs
