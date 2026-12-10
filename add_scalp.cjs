const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

const scanScalpFn = `
export async function scanScalp() {
  console.log("Running Scalp market scan...");
  const now = new Date();
  const utcHour = now.getUTCHours();
  let sessionName = 'Asian';
  if (utcHour >= 7 && utcHour < 12) sessionName = 'London';
  else if (utcHour >= 12 && utcHour < 21) sessionName = 'New York';
  await logSystemEvent(\`System Active: Scanning \${sessionName} Session for Scalp...\`, "info");
  
  if (!isTradingSession()) {
    console.log("Outside NY session. Skipping Scalp scan.");
    await logSystemEvent("Outside active trading hours. Scalp System Idle.", "warn");
    return;
  }
  let foundTrade = false;
  
  for (const pair of PAIRS) {
      await logSystemEvent(\`Scanning \${pair} for Scalp...\`, "info");
    try {
      const scalpExec = await fetchCandles(pair, 'M5', 500);
      const scalpHigher = await fetchCandles(pair, 'M15', 500);
      const scalpHighest = await fetchCandles(pair, 'H1', 500);
      
      const scalpResult = analyze(pair, scalpExec, scalpHigher, scalpHighest);
       if (scalpResult) console.log('Scalp Score for ' + pair + ':', scalpResult.score);
      const livePrice = await fetchLivePrice(pair);
      if (!livePrice) continue;
      
      if (scalpResult && scalpResult.score !== undefined) {
        if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {
            await logSystemEvent(\`Found solid Scalp setup for \${pair} (Score: \${scalpResult.score}/10)\`, "success");
            let skipAlert = false;
            try {
              const { db } = await import('../lib/firebase');
              const { collection, getDocs, query, where } = await import('firebase/firestore');
              const qExisting = query(collection(db, 'signals'), 
                where('type', '==', 'Scalp')
              );
              const existingSnap = await getDocs(qExisting);
              const now = new Date().getTime();
              existingSnap.forEach(d => {
                const lastTrade = d.data();
                if (lastTrade.pair === pair) {
                   const lastTime = new Date(lastTrade.timestamp).getTime();
                   const cooldown = 2 * 60 * 60 * 1000; // 2h for scalp
                   if (now - lastTime < cooldown) {
                      skipAlert = true;
                   }
                }
              });
            } catch (e) {
              console.error("Error checking recent Scalp trades:", e);
            }
            
            if (skipAlert) continue;
            
            let tradeExecuted = false;
            try {
               const res = await executeInternalPaperTrade(pair, scalpResult.direction!, scalpResult.entry!, scalpResult.sl!, scalpResult.tp1!, 'Scalp', scalpResult.score);
               if (res) tradeExecuted = true;
            } catch (err) {
               console.error('Failed paper trade execution:', err);
            }
            
            foundTrade = true;
            const lotSize = (pair.includes('XAU') || pair.includes('GOLD')) ? 0.10 : 0.30;
            const dirIcon = scalpResult.direction === 'bull' ? '🔵' : '🟠';
            const rr = Math.abs(scalpResult.tp1! - scalpResult.entry!) / (Math.abs(scalpResult.entry! - scalpResult.sl!) || 1);
            
            let resultsMsg = '';
            if (scalpResult.isDiamond) {
               resultsMsg += \`💎🌊 *DIAMOND SCALP SETUP* 🌊💎\\n\`;
            } else {
               resultsMsg += \`🌊 *SCALP SETUP* 🌊\\n\`;
            }
            resultsMsg += \`\${dirIcon} *\${pair.replace(/_/g, '\\\\_')}* | *\${scalpResult.direction?.toUpperCase()}*\\n\`;
            resultsMsg += \`⏳ *Timeframe:* Scalp (M5)\\n\`;
            resultsMsg += \`🎯 *Score:* \${scalpResult.isDiamond ? '100% Confluence 💎' : \`\${scalpResult.score}/10\`}\\n\`;
            if (scalpResult.reason) resultsMsg += \`💡 *Confluence:* \${scalpResult.reason.replace(/[_*\`]/g, ' ')}\\n\`;
            resultsMsg += \`⚖️ *R:R:* 1:\${rr.toFixed(1)}\\n\`;
            resultsMsg += \`*Entry:* \${formatPrice(pair, scalpResult.entry!)}\\n\`;
            resultsMsg += \`*SL:* \${formatPrice(pair, scalpResult.sl!)}\\n\`;
            resultsMsg += \`*TP:* \${formatPrice(pair, scalpResult.tp1!)}\\n\`;
            
            if (tradeExecuted) {
               resultsMsg += \`_Limit Order Placed on App_ 🐐\\n#\${pair.replace(/[_\\/]/g, '')} #Scalp\\n\\n\`;
            } else {
               resultsMsg += \`_Signal Alert_ 🐐\\n#\${pair.replace(/[_\\/]/g, '')} #Scalp\\n\\n\`;
            }
            
            await logToFirebase({
              pair,
              type: 'Scalp',
              direction: scalpResult.direction,
              score: scalpResult.score,
              entry: scalpResult.entry,
              sl: scalpResult.sl,
              tp1: scalpResult.tp1,
              tp2: scalpResult.tp2,
              lotSize,
              isDiamond: scalpResult.isDiamond || false,
              executed: tradeExecuted,
              reason: scalpResult.reason
            });
            
            await sendTelegramMessage(resultsMsg);
        } else {
            await logSystemEvent(\`Rejected Scalp \${pair}: Score \${scalpResult.score}/10. Reason: \${scalpResult.reason || 'Insufficient confluence'}\`, "warn");
        }
      } else {
          await logSystemEvent(\`No valid Scalp setup detected for \${pair}. Market structure unclear.\`, "warn");
      }
    } catch (error) {
      console.error(\`Error scanning Scalp \${pair}:\`, error);
    }
  }
}
`;

// Insert the new function before scanSwing
code = code.replace(/export async function scanSwing\(\) \{/, scanScalpFn + "\nexport async function scanSwing() {");

// Add scanScalp to scanMarkets
code = code.replace(/export async function scanMarkets\(\) \{/, "export async function scanMarkets() {\n    await scanScalp();");

fs.writeFileSync('server/auto-trade.ts', code);
