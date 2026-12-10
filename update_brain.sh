#!/bin/bash
sed -i '/export function detectBOS/,/^}/c\
export function detectBOS(\
  swings: ReturnType<typeof detectSwings>,\
  direction: "bull" | "bear"\
): Array<{ dir: "bull" | "bear"; i: number; time: string }> {\
  const breaks: Array<{ dir: "bull" | "bear"; i: number; time: string }> = [];\
\
  const allSwings = [\
    ...swings.highs.map(h => ({ ...h, type: "high" })),\
    ...swings.lows.map(l => ({ ...l, type: "low" }))\
  ].sort((a, b) => a.i - b.i);\
\
  if (allSwings.length < 2) return breaks;\
\
  let lastHigh = allSwings.find(s => s.type === "high")?.price;\
  let lastLow = allSwings.find(s => s.type === "low")?.price;\
\
  for (const swing of allSwings) {\
    if (swing.type === "high") {\
      if (lastHigh !== undefined && swing.price > lastHigh) {\
        if (direction === "bull") breaks.push({ dir: "bull", i: swing.i, time: swing.time });\
      }\
      lastHigh = swing.price;\
    } else {\
      if (lastLow !== undefined && swing.price < lastLow) {\
        if (direction === "bear") breaks.push({ dir: "bear", i: swing.i, time: swing.time });\
      }\
      lastLow = swing.price;\
    }\
  }\
  return breaks;\
}' lib/adam/brain.ts
