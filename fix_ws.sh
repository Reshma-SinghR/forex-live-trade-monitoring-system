#!/bin/bash
sed -i '/const fetchPrices = async () => {/,/return () => clearInterval(interval);/c\
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";\
    const wsUrl = `${protocol}//${window.location.host}/api/ws/oanda`;\
    const ws = new WebSocket(wsUrl);\
\
    ws.onmessage = (event) => {\
      try {\
        const data = JSON.parse(event.data);\
        if (data.type === "PRICE" && data.instrument) {\
          const price = parseFloat(data.closeoutBid);\
          setPrices(prev => ({ ...prev, [data.instrument]: price }));\
        }\
      } catch (e) {}\
    };\
\
    return () => ws.close();' components/PropFirmView.tsx
