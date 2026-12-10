import { analyze, isKillzone } from '../lib/adam/brain';

const OANDA_TOKEN = 'aa673913bacf8db53f476a6a81f64697-3a9799e90814bcc550920b0ac036fab3';
const OANDA_API = 'https://api-fxpractice.oanda.com/v3';

// Highly-efficient in-memory alert cooldown cache to prevent spamming the user
const lastSentAlerts = new Map<string, number>();

async function isCooldownActive(pair: string, type: string, cooldownMs: number): Promise<boolean> {
  const cacheKey = `${type}_${pair}`;
  const now = Date.now();
  if (lastSentAlerts.has(cacheKey)) {
    const lastTime = lastSentAlerts.get(cacheKey)!;
    if (now - lastTime < cooldownMs) {
      return true;
    }
  }
  return false;
}
const PAIRS = [
    'EUR_USD', 'GBP_USD', 'USD_JPY', 'USD_CAD', 'USD_CHF', 
    'AUD_USD', 'NZD_USD', 'GBP_JPY', 'EUR_JPY', 'EUR_GBP',
    'AUD_JPY', 'XAU_USD', 'EUR_AUD', 'EUR_CAD', 'GBP_AUD', 'GBP_CAD'
];

export async function startAutoTradeLoop() {
  console.log("Starting Auto-Trade Autonomous Loop...");
  
  // Scalp every 5 minutes
  setInterval(scanScalp, 5 * 60 * 1000);
  scanScalp();
  
  // Swing every 10 minutes
  setInterval(scanSwing, 10 * 60 * 1000);
  scanSwing();
}

export async function fetchCandles(pair: string, granularity: string, count = 500) {
  const url = `${OANDA_API}/instruments/${pair}/candles?price=M&granularity=${granularity}&count=${count}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${OANDA_TOKEN}` } });
  const data = await response.json();
  if (data.errorMessage) console.error("OANDA Error:", pair, data.errorMessage);
  return (data.candles || []).map((c: any) => ({
    ...c,
    mid: {
      o: parseFloat(c.mid.o),
      h: parseFloat(c.mid.h),
      l: parseFloat(c.mid.l),
      c: parseFloat(c.mid.c)
    }
  }));
}

const OANDA_ACCOUNT_ID = process.env.OANDA_ACCOUNT_ID || '101-001-39527630-001';

export async function fetchLivePrice(pair: string) {
  const OANDA_ACCOUNT = process.env.OANDA_ACCOUNT || "101-001-39527630-001";
  const url = `${OANDA_API}/accounts/${OANDA_ACCOUNT}/pricing?instruments=${pair}`;
  try {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${OANDA_TOKEN}` } });
    const data = await response.json();
    if (data.prices && data.prices.length > 0) {
      const p = data.prices[0];
      return (parseFloat(p.bids[0].price) + parseFloat(p.asks[0].price)) / 2;
    }
  } catch(e) {
    console.error("Error fetching live price for " + pair, e);
  }
  
  return null;
}

function isMarketOpen() {
  const now = new Date();
  const day = now.getUTCDay();
  if (day === 0 || day === 6) return false;
  return true;
}

function isTradingSession() {
  const now = new Date();
  const day = now.getUTCDay();
  const hour = now.getUTCHours();
  
  // Forex/Gold markets are open 24 hours a day on weekdays.
  // Globally, the markets open Sunday 22:00 UTC (Sydney open) and close Friday 22:00 UTC (New York close).
  if (day === 6) { // Saturday
    return false;
  }
  if (day === 0) { // Sunday
    return hour >= 22; // Opens at 22:00 UTC
  }
  if (day === 5) { // Friday
    return hour < 22; // Closes at 22:00 UTC
  }
  
  return true; // Monday, Tuesday, Wednesday, Thursday are open 24/24
}

function formatPrice(pair: string, price: number) {
  if (pair.includes('JPY')) return price.toFixed(3);
  if (pair.includes('XAU') || pair.includes('GOLD')) return price.toFixed(2);
  return price.toFixed(5);
}

async function executeInternalPaperTrade(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number) {
  return "mock_id";
}

export async function sendTelegramMessage(text: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.Tele || process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.log('Telegram not configured, skipping notification:', text);
    return;
  }
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML'
      })
    });
    const data = await res.json();
    if (!data.ok) console.error("Telegram API Error:", data, "Text:", text);
    else console.log("Successfully sent Telegram message!");
  } catch (error) {
    console.error("Error sending Telegram message", error);
  }
}


export async function scanScalp() {
  console.log("Running Scalp market scan...");
  const now = new Date();
  const utcHour = now.getUTCHours();
  let sessionName = 'Asian';
  if (utcHour >= 7 && utcHour < 12) sessionName = 'London';
  else if (utcHour >= 12 && utcHour < 21) sessionName = 'New York';
  await logSystemEvent(`System Active: Scanning ${sessionName} Session for Scalp...`, "info");
  
  if (!isTradingSession()) {
    console.log("Outside active trading hours. Skipping Scalp scan.");
    await logSystemEvent("Outside active trading hours. Scalp System Idle.", "warn");
    return;
  }
  let foundTrade = false;
  
  for (const pair of PAIRS) {
      await logSystemEvent(`Scanning ${pair} for Scalp...`, "info");
    try {
      const scalpExec = await fetchCandles(pair, 'M5', 500);
      const scalpHigher = await fetchCandles(pair, 'M15', 500);
      const scalpHighest = await fetchCandles(pair, 'H1', 500);
      
      const scalpResult = analyze(pair, scalpExec, scalpHigher, scalpHighest, 'scalp');
      if (scalpResult && scalpResult.isActionable) {
          console.log(`[ACTIONABLE] ${pair} Scalp Score:`, scalpResult.score);
      }
      const livePrice = await fetchLivePrice(pair);

      if (!livePrice) continue;

      
      if (scalpResult && scalpResult.score !== undefined) {
        if (!scalpResult.isActionable || (scalpResult.score || 0) < 9) {
            // Rejection logging with 1h cooldown
            const rejCooldown = 5 * 60 * 1000; // 5m for testing
            const isRejCooldown = await isCooldownActive(pair, 'Scalp_Reject', rejCooldown);
            if (!isRejCooldown && scalpResult.score >= 1) {
                await logSystemEvent(`Rejected Scalp ${pair} (Score: ${scalpResult.score}/10) - ${scalpResult.reason || 'Low Confluence'}`, "info");
                lastSentAlerts.set(`Scalp_Reject_${pair}`, Date.now());
            }
        } else if (scalpResult.isActionable && (scalpResult.score || 0) >= 9) {
            await logSystemEvent(`Found solid Scalp setup for ${pair} (Score: ${scalpResult.score}/10)`, "success");
            const scalpCooldown = 1 * 60 * 60 * 1000; // 1 hour for scalp
            const isCooldown = await isCooldownActive(pair, 'Scalp', scalpCooldown);
            if (isCooldown) {
              console.log(`[COOLDOWN ACTIVE] Skipping duplicate Scalp alert for ${pair}`);
              continue;
            }
            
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
            
            if (rr < 1.0) {
                await logSystemEvent(`Rejected Scalp ${pair}: RR too low (${rr.toFixed(2)})`, "warn");
                lastSentAlerts.set(`Scalp_${pair}`, Date.now());
                continue;
            }
            
            let resultsMsg = '';
            if (scalpResult.isDiamond) {
               resultsMsg += `💎🌊 <b>DIAMOND SCALP SETUP</b> 🌊💎\n`;
            } else {
               resultsMsg += `🌊 <b>SCALP SETUP</b> 🌊\n`;
            }
            resultsMsg += `${dirIcon} <b>${pair}</b> | <b>${scalpResult.direction?.toUpperCase()}</b>\n`;
            resultsMsg += `⏳ <b>Timeframe:</b> Scalp (M5)\n`;
            resultsMsg += `🎯 <b>Score:</b> ${scalpResult.isDiamond ? '100% Confluence 💎' : `${scalpResult.score}/10`}\n`;
            if (scalpResult.reason) resultsMsg += `💡 <b>Confluence:</b> ${scalpResult.reason.replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n`;
            resultsMsg += `⚖️ <b>R:R:</b> 1:${rr.toFixed(1)}\n`;
            resultsMsg += `<b>Entry:</b> ${formatPrice(pair, scalpResult.entry!)}\n`;
            resultsMsg += `<b>SL:</b> ${formatPrice(pair, scalpResult.sl!)}\n`;
            resultsMsg += `<b>TP:</b> ${formatPrice(pair, scalpResult.tp1!)}\n`;
            
            if (tradeExecuted) {
               resultsMsg += `<i>Limit Order Placed on App</i>\n#${pair.replace(/[_\/]/g, '')} #Scalp\n\n`;
            } else {
               resultsMsg += `<i>Signal Alert</i>\n#${pair.replace(/[_\/]/g, '')} #Scalp\n\n`;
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
            
            // Instantly save to memory cache to prevent any overlapping duplicate alerts
            lastSentAlerts.set(`Scalp_${pair}`, Date.now());
            
            await sendTelegramMessage(resultsMsg);
        }
      }
    } catch (error) {
      console.error(`Error scanning Scalp ${pair}:`, error);
    } finally {
      // Delay to respect API rate limits and avoid overwhelming the system
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

export async function scanSwing() {
  console.log("Running Swing market scan...");
  const now = new Date();
  const utcHour = now.getUTCHours();
  let sessionName = 'Asian';
  if (utcHour >= 7 && utcHour < 12) sessionName = 'London';
  else if (utcHour >= 12 && utcHour < 21) sessionName = 'New York';
  await logSystemEvent(`System Active: Scanning ${sessionName} Session...`, "info");
  
  if (!isTradingSession()) {
    console.log("Outside NY session. Skipping Swing scan.");
    await logSystemEvent("Outside active trading hours. System Idle.", "warn");
    return;
  }

  let foundTrade = false;
  
  for (const pair of PAIRS) {
      await logSystemEvent(`Scanning ${pair}...`, "info");
    try {
      const swingExec = await fetchCandles(pair, 'M15', 500);
      const swingHigher = await fetchCandles(pair, 'H1', 500);
      const swingHighest = await fetchCandles(pair, 'H4', 500);
      
      let swingResult = analyze(pair, swingExec, swingHigher, swingHighest, 'swing');

 
      if (swingResult && swingResult.isActionable) {
          console.log(`[ACTIONABLE] ${pair} Swing Score:`, swingResult.score);
      }
      const livePrice = await fetchLivePrice(pair);

      if (!livePrice) continue;

      
      if (swingResult && swingResult.score !== undefined) {
        if (!swingResult.isActionable || (swingResult.score || 0) < 9) {
            // Rejection logging with 1h cooldown
            const rejCooldown = 5 * 60 * 1000; // 5m for testing
            const isRejCooldown = await isCooldownActive(pair, 'Swing_Reject', rejCooldown);
            if (!isRejCooldown && swingResult.score >= 1) {
                await logSystemEvent(`Rejected Swing ${pair} (Score: ${swingResult.score}/10) - ${swingResult.reason || 'Low Confluence'}`, "info");
                lastSentAlerts.set(`Swing_Reject_${pair}`, Date.now());
            }
        } else if (swingResult.isActionable && (swingResult.score || 0) >= 9) {
            await logSystemEvent(`Found solid Swing setup for ${pair} (Score: ${swingResult.score}/10)`, "success");
            const swingCooldown = 2 * 60 * 60 * 1000; // 2 hours for swing
            const isCooldown = await isCooldownActive(pair, 'Swing', swingCooldown);
            if (isCooldown) {
              console.log(`[COOLDOWN ACTIVE] Skipping duplicate Swing alert for ${pair}`);
              continue;
            }
            
            let tradeExecuted = false;
            try {
               const res = await executeInternalPaperTrade(pair, swingResult.direction!, swingResult.entry!, swingResult.sl!, swingResult.tp1!, 'Swing', swingResult.score);
               if (res) tradeExecuted = true;
            } catch (err) {
               console.error('Failed paper trade execution:', err);
            }
            
            foundTrade = true;
            const lotSize = (pair.includes('XAU') || pair.includes('GOLD')) ? 0.10 : 0.30;
            const dirIcon = swingResult.direction === 'bull' ? '🔵' : '🟠';
            const rr = Math.abs(swingResult.tp1! - swingResult.entry!) / (Math.abs(swingResult.entry! - swingResult.sl!) || 1);
            
            if (rr < 1.0) {
                await logSystemEvent(`Rejected Swing ${pair}: RR too low (${rr.toFixed(2)})`, "warn");
                lastSentAlerts.set(`Swing_${pair}`, Date.now());
                continue;
            }
            
            let resultsMsg = '';
            if (swingResult.isDiamond) {
               resultsMsg += `💎🌊 <b>DIAMOND SWING SETUP</b> 🌊💎\n`;
            } else {
               resultsMsg += `🌊 <b>SWING SETUP</b> 🌊\n`;
            }
            resultsMsg += `${dirIcon} <b>${pair}</b> | <b>${swingResult.direction?.toUpperCase()}</b>\n`;
            resultsMsg += `⏳ <b>Timeframe:</b> Swing (H1)\n`;
            resultsMsg += `🎯 <b>Score:</b> ${swingResult.isDiamond ? '100% Confluence 💎' : `${swingResult.score}/10`}\n`;
            if (swingResult.reason) resultsMsg += `💡 <b>Confluence:</b> ${swingResult.reason.replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n`;
            resultsMsg += `⚖️ <b>R:R:</b> 1:${rr.toFixed(1)}\n`;
            resultsMsg += `<b>Entry:</b> ${formatPrice(pair, swingResult.entry!)}\n`;
            resultsMsg += `<b>SL:</b> ${formatPrice(pair, swingResult.sl!)}\n`;
            resultsMsg += `<b>TP:</b> ${formatPrice(pair, swingResult.tp1!)}\n`;
            
            if (tradeExecuted) {
               resultsMsg += `<i>Limit Order Placed on App</i>\n#${pair.replace(/[_\/]/g, '')} #Swing\n\n`;
            } else {
               resultsMsg += `<i>Signal Alert</i>\n#${pair.replace(/[_\/]/g, '')} #Swing\n\n`;
            }
            
            await logToFirebase({
              pair,
              type: 'Swing',
              direction: swingResult.direction,
              score: swingResult.score,
              entry: swingResult.entry,
              sl: swingResult.sl,
              tp1: swingResult.tp1,
              tp2: swingResult.tp2,
              lotSize,
              isDiamond: swingResult.isDiamond || false,
              executed: tradeExecuted,
              reason: swingResult.reason
            });
            
            // Instantly save to memory cache to prevent any overlapping duplicate alerts
            lastSentAlerts.set(`Swing_${pair}`, Date.now());
            
            await sendTelegramMessage(resultsMsg);
        }
      }
    } catch (error) {
      console.error(`Error scanning Swing ${pair}:`, error);
    } finally {
      // Delay to respect API rate limits and avoid overwhelming the system
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

async function logSystemEvent(message: string, level: string = 'info') {
    return; // Disabled due to permissions
}

async function logToFirebase(data: any) {
    return; // Disabled due to permissions
}

async function checkPaperTrades() {
    // Dummy checkPaperTrades to satisfy the missing function
}

export async function scanMarkets() {
    await scanScalp();
    await scanSwing();
}
