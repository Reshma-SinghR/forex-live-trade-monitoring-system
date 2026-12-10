#!/bin/bash
sed -i '/const entryDiff = livePrice - scalpResult.entry!;/d' server/auto-trade.ts
sed -i '/scalpResult.entry = livePrice;/d' server/auto-trade.ts
sed -i '/scalpResult.sl = scalpResult.sl! + entryDiff;/d' server/auto-trade.ts
sed -i '/scalpResult.tp1 = scalpResult.tp1! + entryDiff;/d' server/auto-trade.ts
sed -i '/scalpResult.tp2 = scalpResult.tp2! + entryDiff;/d' server/auto-trade.ts

sed -i '/const entryDiff = livePrice - swingResult.entry!;/d' server/auto-trade.ts
sed -i '/swingResult.entry = livePrice;/d' server/auto-trade.ts
sed -i '/swingResult.sl = swingResult.sl! + entryDiff;/d' server/auto-trade.ts
sed -i '/swingResult.tp1 = swingResult.tp1! + entryDiff;/d' server/auto-trade.ts
sed -i '/swingResult.tp2 = swingResult.tp2! + entryDiff;/d' server/auto-trade.ts

sed -i "s/status: 'open'/status: 'pending'/g" server/auto-trade.ts
sed -i "s/Market Execution/Limit Order/g" server/auto-trade.ts
