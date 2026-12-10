#!/bin/bash
sed -i '/function isTradingSession() {/i \
function isMarketOpen() {\
  const now = new Date();\
  const day = now.getUTCDay();\
  if (day === 0 || day === 6) return false;\
  return true;\
}\
' server/auto-trade.ts

sed -i '/async function checkPaperTrades() {/a\
  if (!isMarketOpen()) return;' server/auto-trade.ts
