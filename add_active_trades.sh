#!/bin/bash
sed -i '/const \[isReady, setIsReady\] = useState(false);/a\
  const [activeTrades, setActiveTrades] = useState<any[]>([]);\
  const [prices, setPrices] = useState<Record<string, number>>({});\
\
  useEffect(() => {\
    const fetchPrices = async () => {\
      try {\
        const res = await fetch("/api/auto-trade/prices");\
        const data = await res.json();\
        setPrices(data);\
      } catch (e) {}\
    };\
    fetchPrices();\
    const interval = setInterval(fetchPrices, 5000);\
    return () => clearInterval(interval);\
  }, []);\
\
  useEffect(() => {\
    const activeQuery = query(collection(db, "paper_trades"), where("status", "in", ["open", "pending"]));\
    const unsubActive = onSnapshot(activeQuery, (snapshot) => {\
      setActiveTrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));\
    });\
    return () => unsubActive();\
  }, []);\
\
  const floatingPnl = useMemo(() => {\
    return activeTrades.reduce((sum, t) => {\
      if (t.status !== "open") return sum;\
      const cp = prices[t.pair];\
      if (!cp) return sum;\
      let diff = t.direction === "bull" ? (cp - t.entry) : (t.entry - cp);\
      let units = (t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 10 : 30000;\
      let pnl = t.pair.includes("JPY") ? ((diff * units) / cp) : (diff * units);\
      let commission = ((t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 0.10 : 0.30) * 6;\
      return sum + (pnl - commission);\
    }, 0);\
  }, [activeTrades, prices]);\
' components/PropFirmView.tsx
