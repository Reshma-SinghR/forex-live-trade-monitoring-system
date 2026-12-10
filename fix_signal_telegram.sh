#!/bin/bash

# We will write a small node script to update the file safely instead of complex sed
cat << 'NODE_EOF' > modify.js
const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Function to calculate RR
const calcRR = (entry, sl, tp) => {
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  return risk > 0 ? (reward / risk).toFixed(1) : '0.0';
};

// Update scalp signal
code = code.replace(
  /resultsMsg \+\= \`\$\{alertIcon\} \*\$\{pair\}\* - \$\{scalpResult.direction\?.toUpperCase\(\)\} \(Score: \$\{scalpResult.score\}\/10\)\\n\`;[\s\S]*?resultsMsg \+\= \`   Entry: \$\{formatPrice\(pair, scalpResult.entry!\)\}, SL: \$\{formatPrice\(pair, scalpResult.sl!\)\}, TP: \$\{formatPrice\(pair, scalpResult.tp1!\)\}\\n\\n\`;/,
  `const dirIcon = scalpResult.direction === 'bull' ? '🟢' : '🔴';
        const rr = Math.abs(scalpResult.tp1! - scalpResult.entry!) / (Math.abs(scalpResult.entry! - scalpResult.sl!) || 1);
        resultsMsg += \`\n\${dirIcon} *\${pair}* | *\${scalpResult.direction?.toUpperCase()}*\n\`;
        resultsMsg += \`📊 *Setup:* Scalp (M5)\n\`;
        resultsMsg += \`🎯 *Score:* \${scalpResult.score}/10\n\`;
        if (scalpResult.reason) resultsMsg += \`💡 *Confluence:* \${scalpResult.reason}\n\`;
        resultsMsg += \`⚖️ *R:R:* 1:\${rr.toFixed(1)}\n\`;
        resultsMsg += \`\n*Entry:* \` + formatPrice(pair, scalpResult.entry!) + \`\n\`;
        resultsMsg += \`*SL:* \` + formatPrice(pair, scalpResult.sl!) + \`\n\`;
        resultsMsg += \`*TP:* \` + formatPrice(pair, scalpResult.tp1!) + \`\n\`;
        resultsMsg += \`\n_Limit Order Placed on App_ 🐐\n#\${pair.replace('/', '')} #Scalp\n\n\`;`
);

// Update swing signal
code = code.replace(
  /resultsMsg \+\= \`\$\{alertIcon\} \*\$\{pair\}\* - \$\{swingResult.direction\?.toUpperCase\(\)\} \(Score: \$\{swingResult.score\}\/10\)\\n\`;[\s\S]*?resultsMsg \+\= \`   Entry: \$\{formatPrice\(pair, swingResult.entry!\)\}, SL: \$\{formatPrice\(pair, swingResult.sl!\)\}, TP: \$\{formatPrice\(pair, swingResult.tp1!\)\}\\n\\n\`;/,
  `const dirIcon = swingResult.direction === 'bull' ? '🟢' : '🔴';
        const rr = Math.abs(swingResult.tp1! - swingResult.entry!) / (Math.abs(swingResult.entry! - swingResult.sl!) || 1);
        resultsMsg += \`\n\${dirIcon} *\${pair}* | *\${swingResult.direction?.toUpperCase()}*\n\`;
        resultsMsg += \`📊 *Setup:* Swing (H1)\n\`;
        resultsMsg += \`🎯 *Score:* \${swingResult.score}/10\n\`;
        if (swingResult.reason) resultsMsg += \`💡 *Confluence:* \${swingResult.reason}\n\`;
        resultsMsg += \`⚖️ *R:R:* 1:\${rr.toFixed(1)}\n\`;
        resultsMsg += \`\n*Entry:* \` + formatPrice(pair, swingResult.entry!) + \`\n\`;
        resultsMsg += \`*SL:* \` + formatPrice(pair, swingResult.sl!) + \`\n\`;
        resultsMsg += \`*TP:* \` + formatPrice(pair, swingResult.tp1!) + \`\n\`;
        resultsMsg += \`\n_Limit Order Placed on App_ 🐐\n#\${pair.replace('/', '')} #Swing\n\n\`;`
);

// Update Closed Trade signal
code = code.replace(
  /const msg = \`🔔 \*Trade Closed: \$\{t.pair\}\*[\s\S]*?_\(Executed on AI Studio App\)_(\`;)/,
  `const isProfit = finalPnl >= 0;
            const pnlIcon = isProfit ? '💰' : '🛑';
            const msg = \`\${pnlIcon} *Trade Closed: \${t.pair}*\n\n\` +
            \`*Outcome:* \${outcome}\n\` +
            \`*Entry:* \${formatPrice(t.pair, t.entry)}\n\` +
            \`*Close:* \${formatPrice(t.pair, actualClosePrice)}\n\n\` +
            \`*Net PnL:* $\${finalPnl.toFixed(2)}\n\` +
            \`_(Executed on AI Studio App)_\`;`
);


fs.writeFileSync('server/auto-trade.ts', code);
NODE_EOF

node modify.js
