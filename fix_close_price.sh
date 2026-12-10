#!/bin/bash
sed -i '/if (closed) {/,/^      }/c\
      if (closed) {\
        let lotSize = (t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 0.10 : 0.30;\
        let units = (t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 10 : 30000;\
        \
        let actualClosePrice = cp.c;\
        if (outcome === "SL hit") actualClosePrice = t.sl;\
        if (outcome === "TP hit") actualClosePrice = t.tp;\
        \
        let diff = t.direction === "bull" ? (actualClosePrice - t.entry) : (t.entry - actualClosePrice);\
        let pnl = t.pair.includes("JPY") ? ((diff * units) / actualClosePrice) : (diff * units);\
        let commission = lotSize * 6;\
        let finalPnl = pnl - commission;\
\
        await updateDoc(doc(db, "paper_trades", d.id), {\
          status: "closed",\
          closePrice: actualClosePrice,\
          outcome,\
          pnl: finalPnl,\
          closedAt: new Date().toISOString()\
        });\
\
        /* Add to Prop Firm Simulator Dashboard! */\
        try {\
          await addDoc(collection(db, "trades"), {\
            pnl: finalPnl,\
            balanceAfter: 5000 + finalPnl,\
            date: new Date().toLocaleTimeString(),\
            createdAt: new Date().toISOString()\
          });\
        } catch(e) {}\
\
        await addDoc(collection(db, "logs"), {\
          timestamp: new Date().toISOString(),\
          message: `Demo Trade Closed: ${t.pair} (${outcome}) at ${actualClosePrice}. PnL: $${finalPnl.toFixed(2)}`,\
          level: "info"\
        });\
\
        // Telegram Notification\
        try {\
            const msg = `🔔 *Trade Closed: ${t.pair}*\n\nOutcome: ${outcome}\nEntry: ${t.entry}\nClose: ${actualClosePrice}\n\n*💰 PnL: $${finalPnl.toFixed(2)}*\n_(Goat Funded $5k | 1:100)_`;\
            const botToken = process.env.TELEGRAM_BOT_TOKEN;\
            const chatId = process.env.TELEGRAM_CHAT_ID;\
            if (botToken && chatId) {\
              const url = `https://api.telegram.org/bot${botToken}/sendMessage`;\
              await fetch(url, {\
                method: "POST",\
                headers: { "Content-Type": "application/json" },\
                body: JSON.stringify({\
                  chat_id: chatId,\
                  text: msg,\
                  parse_mode: "Markdown"\
                })\
              });\
            }\
        } catch(e) {}\
\
        console.log(`[PAPER TRADE CLOSED] ${t.pair} -> ${outcome} at ${actualClosePrice} (PnL: $${finalPnl.toFixed(2)})`);\
      }' server/auto-trade.ts
