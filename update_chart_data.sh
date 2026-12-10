#!/bin/bash
sed -i '/const chartData = useMemo/,/}, \[initialBalance, tradeHistory\]);/c\
  const chartData = useMemo(() => {\
    const data = [{ trade: 0, balance: initialBalance, date: "Start" }];\
    const chronological = [...tradeHistory].reverse();\
    let acc = initialBalance;\
    chronological.forEach((t, i) => {\
      data.push({\
        trade: i + 1,\
        balance: acc += t.pnl,\
        date: t.date\
      });\
    });\
    if (activeTrades.length > 0 || tradeHistory.length > 0) {\
      data.push({\
        trade: data.length,\
        balance: currentBalance,\
        date: "Now"\
      });\
    }\
    return data;\
  }, [initialBalance, tradeHistory, currentBalance, activeTrades.length]);' components/PropFirmView.tsx
