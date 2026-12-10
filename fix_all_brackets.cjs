const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

code = code.replace(
  /            await sendTelegramMessage\(resultsMsg\);\n        \n      \}\n    \} catch \(error\) \{/g,
  `            await sendTelegramMessage(resultsMsg);\n        }\n      }\n    } catch (error) {`
);

fs.writeFileSync('server/auto-trade.ts', code);
