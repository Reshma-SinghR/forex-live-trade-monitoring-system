#!/bin/bash
sed -i 's/import { analyze } from '"'"'..\/lib\/adam\/brain'"'"';/import { analyze, isKillzone } from '"'"'..\/lib\/adam\/brain'"'"';/g' server/auto-trade.ts

sed -i '/function isTradingSession() {/,/^}/c\
function isTradingSession() {\
  const now = new Date();\
  const day = now.getUTCDay();\
  if (day === 0 || day === 6) return false;\
  return isKillzone(now.toISOString());\
}' server/auto-trade.ts

sed -i 's/scalpResult.score >= 9/scalpResult.score === 10/g' server/auto-trade.ts
sed -i 's/swingResult.score >= 9/swingResult.score === 10/g' server/auto-trade.ts
