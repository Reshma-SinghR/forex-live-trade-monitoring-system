#!/bin/bash
sed -i '/function isTradingSession() {/i \
async function fetchLivePrice(pair: string) {\
  const OANDA_ACCOUNT = process.env.OANDA_ACCOUNT || "101-011-23654477-001";\
  const url = `${OANDA_API}/accounts/${OANDA_ACCOUNT}/pricing?instruments=${pair}`;\
  try {\
    const response = await fetch(url, { headers: { Authorization: `Bearer ${OANDA_TOKEN}` } });\
    const data = await response.json();\
    if (data.prices && data.prices.length > 0) {\
      const p = data.prices[0];\
      return (parseFloat(p.bids[0].price) + parseFloat(p.asks[0].price)) / 2;\
    }\
  } catch(e) {\
    console.error("Error fetching live price for", pair, e);\
  }\
  return null;\
}\
' server/auto-trade.ts
