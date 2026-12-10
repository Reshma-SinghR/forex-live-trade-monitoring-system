#!/bin/bash
sed -i '/const scalpResult = analyze/a\
      const livePrice = await fetchLivePrice(pair);\
      if (!livePrice) continue;\
      const entryDiff = livePrice - scalpResult.entry!;\
      scalpResult.entry = livePrice;\
      scalpResult.sl = scalpResult.sl! + entryDiff;\
      scalpResult.tp1 = scalpResult.tp1! + entryDiff;\
      scalpResult.tp2 = scalpResult.tp2! + entryDiff;' server/auto-trade.ts

sed -i 's/Set Demo Limit Order!/Market Execution!/g' server/auto-trade.ts

sed -i '/const swingResult = analyze/a\
      const livePrice = await fetchLivePrice(pair);\
      if (!livePrice) continue;\
      const entryDiff = livePrice - swingResult.entry!;\
      swingResult.entry = livePrice;\
      swingResult.sl = swingResult.sl! + entryDiff;\
      swingResult.tp1 = swingResult.tp1! + entryDiff;\
      swingResult.tp2 = swingResult.tp2! + entryDiff;' server/auto-trade.ts

