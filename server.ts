import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import http from "http";
import https from "https";
import { WebSocketServer, WebSocket } from "ws";
import { startAutoTradeLoop } from "./server/auto-trade";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check to keep app alive
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Manual trigger for cron jobs (so external cron like UptimeRobot can trigger it directly)
  app.get("/api/cron/scan", async (req, res) => {
    try {
      const { scanMarkets } = await import("./server/auto-trade");
      await scanMarkets();
      res.json({ success: true, message: "Scan triggered successfully" });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Use the provided OANDA token or environment variable
  const OANDA_TOKEN = 'aa673913bacf8db53f476a6a81f64697-3a9799e90814bcc550920b0ac036fab3';
  const OANDA_API = 'https://api-fxpractice.oanda.com/v3';
  const OANDA_STREAM = 'https://stream-fxpractice.oanda.com/v3';

  const OANDA_ACCOUNT = '101-001-39527630-001';

  app.get("/api/oanda/candles", async (req, res) => {
    try {
      const { pair, granularity, count } = req.query;
      
      if (!pair || !granularity) {
        return res.status(400).json({ error: "Missing pair or granularity" });
      }

      const fetchCount = count || 500;
      const url = `${OANDA_API}/instruments/${pair}/candles?price=M&granularity=${granularity}&count=${fetchCount}`;
      
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${OANDA_TOKEN}` }
      });
      
      const data = await response.json();
      
      if (data.candles) {
        res.json({ candles: data.candles });
      } else {
        res.status(400).json({ error: data.errorMessage || 'Failed to fetch candles', details: data });
      }
    } catch (error) {
      console.error("Error fetching OANDA candles:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auto-trade/scan", async (req, res) => {
    try {
      const { scanMarkets } = await import("./server/auto-trade");
      await scanMarkets();
      res.json({ success: true, message: "Manual scan completed." });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Scan failed" });
    }
  });

  app.post("/api/auto-trade/test-telegram", async (req, res) => {
    try {
      const { sendTelegramMessage } = await import("./server/auto-trade");
      await sendTelegramMessage("🤖 *Test Message from AutoTrade Core*\n\nYour Telegram integration is working perfectly.");
      res.json({ success: true, message: "Test message sent." });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.post("/api/gemini/analyze-market", async (req, res) => {
    try {
      const { pair, price, change, direction } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({ analysis: "System requires GEMINI_API_KEY to generate real analysis." });
      }
      
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const prompt = `You are a professional forex trading algorithm. Give a short, punchy 2-sentence market projection for the pair ${pair}. Current price is ${price}, change is ${change}%. The algorithmic scan shows a ${direction} direction. Use professional institutional trading terms (e.g. liquidity sweep, order block, structural shift). No fluff, no warnings, just direct projection.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });
      
      res.json({ analysis: response.text });
    } catch (e: any) {
      console.error("Gemini API error:", e);
      if (e?.status === 503 || e?.status === 'UNAVAILABLE' || e?.message?.includes('503') || e?.message?.includes('UNAVAILABLE')) {
        return res.json({ analysis: "AI Analysis is currently unavailable due to high demand. Please rely on technical parameters for now." });
      }
      res.status(500).json({ error: "Failed to generate AI analysis", details: e.message });
    }
  });

  app.get("/api/auto-trade/prices", async (req, res) => {
    try {
      const url = `${OANDA_API}/accounts/${OANDA_ACCOUNT}/pricing?instruments=EUR_USD,GBP_USD,USD_JPY,USD_CAD,USD_CHF,AUD_USD,NZD_USD,GBP_JPY,EUR_JPY,EUR_GBP,AUD_JPY,XAU_USD,EUR_AUD,EUR_CAD,GBP_AUD,GBP_CAD`;
      const response = await fetch(url, { headers: { Authorization: `Bearer ${OANDA_TOKEN}` } });
      const data = await response.json();
      const prices: Record<string, number> = {};
      if (data.prices) {
        data.prices.forEach((p: any) => {
          const mid = (parseFloat(p.bids[0].price) + parseFloat(p.asks[0].price)) / 2;
          prices[p.instrument] = mid;
        });
      }
      res.json(prices);
    } catch (error) {
      console.error("Error fetching prices:", error);
      res.status(500).json({ error: "Failed to fetch prices" });
    }
  });

  const server = http.createServer(app);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // WebSocket Server for OANDA Streaming
  const wss = new WebSocketServer({ server, path: '/api/ws/oanda' });
  
  let oandaReq: import('http').ClientRequest | null = null;
  const clients = new Set<WebSocket>();

  function connectOandaStream() {
    if (oandaReq) {
      oandaReq.destroy();
    }
    const instruments = "EUR_USD,GBP_USD,USD_JPY,USD_CAD,USD_CHF,AUD_USD,NZD_USD,GBP_JPY,EUR_JPY,EUR_GBP,AUD_JPY,XAU_USD,EUR_AUD,EUR_CAD,GBP_AUD,GBP_CAD";
    const url = `${OANDA_STREAM}/accounts/${OANDA_ACCOUNT}/pricing/stream?instruments=EUR_USD,GBP_USD,USD_JPY,USD_CAD,USD_CHF,AUD_USD,NZD_USD,GBP_JPY,EUR_JPY,EUR_GBP,AUD_JPY,XAU_USD,EUR_AUD,EUR_CAD,GBP_AUD,GBP_CAD`;
    
    let isReconnecting = false;
    
    oandaReq = https.get(url, { headers: { Authorization: `Bearer ${OANDA_TOKEN}` } }, (res) => {
      let buffer = '';
      res.on('data', (chunk: Buffer) => {
        buffer += chunk.toString();
        const parts = buffer.split('\n');
        buffer = parts.pop() || '';
        for (const part of parts) {
          if (part.trim()) {
            try {
              JSON.parse(part); // validate JSON
              clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                  client.send(part);
                }
              });
            } catch (e) {
              console.error("Failed to parse OANDA stream part", e);
            }
          }
        }
      });
      
      res.on('end', () => {
        if (!isReconnecting && streamConnected) {
          isReconnecting = true;
          console.log("OANDA stream ended. Reconnecting in 5s...");
          setTimeout(() => { isReconnecting = false; connectOandaStream(); }, 5000);
        }
      });
    }).on('error', (err: Error) => {
      if (!isReconnecting && streamConnected) {
        isReconnecting = true;
        console.error("OANDA stream error:", err.message);
        setTimeout(() => { isReconnecting = false; connectOandaStream(); }, 5000);
      }
    });
  }
  
  // Only connect if there are clients to save bandwidth
  let streamConnected = false;

  wss.on('connection', (ws: WebSocket) => {
    console.log("Client connected to OANDA WebSocket");
    clients.add(ws);
    
    if (!streamConnected) {
      connectOandaStream();
      streamConnected = true;
    }

    ws.on('close', () => {
      clients.delete(ws);
      if (clients.size === 0 && oandaReq) {
        console.log("No clients left, disconnecting OANDA stream");
        oandaReq.destroy();
        oandaReq = null;
        streamConnected = false;
      }
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startAutoTradeLoop();
  });
}

startServer();
