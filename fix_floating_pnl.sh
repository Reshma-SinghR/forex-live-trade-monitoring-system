#!/bin/bash
sed -i 's/let finalPnl = pnl - commission;/let finalPnl = t.status === "pending" ? 0 : (pnl - commission);/g' components/PropFirmView.tsx
