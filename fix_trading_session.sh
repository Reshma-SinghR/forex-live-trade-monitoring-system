#!/bin/bash
sed -i '/function isTradingSession() {/,/^}/c\
function isTradingSession() {\
  const now = new Date();\
  const day = now.getUTCDay();\
  if (day === 0 || day === 6) return false;\
  const hr = now.getUTCHours();\
  return hr >= 8 && hr < 22;\
}' server/auto-trade.ts
