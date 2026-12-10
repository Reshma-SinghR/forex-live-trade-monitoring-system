const fs = require('fs');

let code = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Replace newlines missing in Scalp and Swing messages
code = code.replace(/resultsMsg \+= `\$\{dirIcon\} \*\$\{pair\}\* \| \*\$\{scalpResult\.direction\?\.toUpperCase\(\)\}\*`;/g, 'resultsMsg += `${dirIcon} *${pair.replace(\'_\', \'\\\\_\')}* | *${scalpResult.direction?.toUpperCase()}*\\n`;');
code = code.replace(/resultsMsg \+= `📊 \*Setup:\* Scalp \(M5\)`/g, 'resultsMsg += `📊 *Setup:* Scalp (M5)\\n`');
code = code.replace(/resultsMsg \+= `🎯 \*Score:\* \$\{scalpResult\.score\}\/10`/g, 'resultsMsg += `🎯 *Score:* ${scalpResult.score}/10\\n`');
code = code.replace(/resultsMsg \+= `💡 \*Confluence:\* \$\{scalpResult\.reason\}`/g, 'resultsMsg += `💡 *Confluence:* ${scalpResult.reason}\\n`');
code = code.replace(/resultsMsg \+= `⚖️ \*R:R:\* 1:\$\{rr\.toFixed\(1\)\}`/g, 'resultsMsg += `⚖️ *R:R:* 1:${rr.toFixed(1)}\\n`');
code = code.replace(/resultsMsg \+= `\*Entry:\* ` \+ formatPrice\(pair, scalpResult\.entry\!\) \+ ``;/g, 'resultsMsg += `*Entry:* ${formatPrice(pair, scalpResult.entry!)}\\n`;');
code = code.replace(/resultsMsg \+= `\*SL:\* ` \+ formatPrice\(pair, scalpResult\.sl\!\) \+ ``;/g, 'resultsMsg += `*SL:* ${formatPrice(pair, scalpResult.sl!)}\\n`;');
code = code.replace(/resultsMsg \+= `\*TP:\* ` \+ formatPrice\(pair, scalpResult\.tp1\!\) \+ ``;/g, 'resultsMsg += `*TP:* ${formatPrice(pair, scalpResult.tp1!)}\\n`;');
code = code.replace(/resultsMsg \+= `_Limit Order Placed on App_ 🐐#\$\{pair\.replace\('\/', ''\)\} #Scalp`;/g, 'resultsMsg += `_Limit Order Placed on App_ 🐐#${pair.replace(/[_\\/]/g, \'\')} #Scalp\\n\\n`;');

// Same for Swing
code = code.replace(/resultsMsg \+= `\$\{dirIcon\} \*\$\{pair\}\* \| \*\$\{swingResult\.direction\?\.toUpperCase\(\)\}\*`;/g, 'resultsMsg += `${dirIcon} *${pair.replace(\'_\', \'\\\\_\')}* | *${swingResult.direction?.toUpperCase()}*\\n`;');
code = code.replace(/resultsMsg \+= `📊 \*Setup:\* Swing \(H1\)`/g, 'resultsMsg += `📊 *Setup:* Swing (H1)\\n`');
code = code.replace(/resultsMsg \+= `🎯 \*Score:\* \$\{swingResult\.score\}\/10`/g, 'resultsMsg += `🎯 *Score:* ${swingResult.score}/10\\n`');
code = code.replace(/resultsMsg \+= `💡 \*Confluence:\* \$\{swingResult\.reason\}`/g, 'resultsMsg += `💡 *Confluence:* ${swingResult.reason}\\n`');
code = code.replace(/resultsMsg \+= `⚖️ \*R:R:\* 1:\$\{rr\.toFixed\(1\)\}`/g, 'resultsMsg += `⚖️ *R:R:* 1:${rr.toFixed(1)}\\n`');
code = code.replace(/resultsMsg \+= `\*Entry:\* ` \+ formatPrice\(pair, swingResult\.entry\!\) \+ ``;/g, 'resultsMsg += `*Entry:* ${formatPrice(pair, swingResult.entry!)}\\n`;');
code = code.replace(/resultsMsg \+= `\*SL:\* ` \+ formatPrice\(pair, swingResult\.sl\!\) \+ ``;/g, 'resultsMsg += `*SL:* ${formatPrice(pair, swingResult.sl!)}\\n`;');
code = code.replace(/resultsMsg \+= `\*TP:\* ` \+ formatPrice\(pair, swingResult\.tp1\!\) \+ ``;/g, 'resultsMsg += `*TP:* ${formatPrice(pair, swingResult.tp1!)}\\n`;');
code = code.replace(/resultsMsg \+= `_Limit Order Placed on App_ 🐐#\$\{pair\.replace\('\/', ''\)\} #Swing`;/g, 'resultsMsg += `_Limit Order Placed on App_ 🐐#${pair.replace(/[_\\/]/g, \'\')} #Swing\\n\\n`;');

fs.writeFileSync('server/auto-trade.ts', code);
