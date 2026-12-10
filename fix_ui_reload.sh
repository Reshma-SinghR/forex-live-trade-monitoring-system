#!/bin/bash
sed -i '/const resetChallenge = async () => {/i \
  const fetchPricesREST = async () => {\
    try {\
      const res = await fetch("/api/auto-trade/prices");\
      const data = await res.json();\
      setPrices(prev => ({ ...prev, ...data }));\
    } catch (e) {}\
  };\
' components/PropFirmView.tsx

sed -i 's/<div className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Current Equity<\/div>/<div className="text-sm font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2">Current Equity <button onClick={fetchPricesREST} className="p-1 hover:bg-white\/10 rounded"><RefreshCw className="w-3 h-3"\/><\/button><\/div>/g' components/PropFirmView.tsx
