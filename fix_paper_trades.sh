#!/bin/bash
sed -i 's/h: candles\[candles.length - 1\].mid.h/h: parseFloat(candles\[candles.length - 1\].mid.h)/g' server/auto-trade.ts
sed -i 's/l: candles\[candles.length - 1\].mid.l/l: parseFloat(candles\[candles.length - 1\].mid.l)/g' server/auto-trade.ts
sed -i 's/c: candles\[candles.length - 1\].mid.c/c: parseFloat(candles\[candles.length - 1\].mid.c)/g' server/auto-trade.ts
