#!/bin/bash
sed -i 's/const { sendTelegramMessage } = await import(".\/server\/auto-trade");//g' server/auto-trade.ts
