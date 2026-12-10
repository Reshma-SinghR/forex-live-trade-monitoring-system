#!/bin/bash
sed -i '/<Card className="overflow-hidden">/i \
          <Card className="overflow-hidden mb-6">\
            <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">\
              <h3 className="font-medium text-white flex items-center gap-2">\
                <Activity className="w-5 h-5 text-indigo-400" />\
                Active Setups (Automation)\
              </h3>\
              <span className="bg-indigo-500/10 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/20">\
                {activeTrades.length} Active\
              </span>\
            </div>\
            <div className="overflow-x-auto">\
              <table className="w-full text-left text-sm">\
                <thead className="bg-black/40 text-zinc-400">\
                  <tr>\
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Pair / Type</th>\
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Status</th>\
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Entry / Price</th>\
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Floating PnL</th>\
                  </tr>\
                </thead>\
                <tbody className="divide-y divide-white/10 text-zinc-300">\
                  {activeTrades.length === 0 ? (\
                    <tr>\
                      <td colSpan={4} className="p-8 text-center text-zinc-500">\
                        Scanning markets...\
                      </td>\
                    </tr>\
                  ) : (\
                    activeTrades.map((t) => {\
                      const cp = prices[t.pair] || 0;\
                      let diff = t.direction === "bull" ? (cp - t.entry) : (t.entry - cp);\
                      let units = (t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 10 : 30000;\
                      let pnl = t.pair.includes("JPY") ? ((diff * units) / cp) : (diff * units);\
                      let commission = ((t.pair.includes("XAU") || t.pair.includes("GOLD")) ? 0.10 : 0.30) * 6;\
                      let finalPnl = pnl - commission;\
                      let isProfitable = finalPnl >= 0;\
                      return (\
                      <tr key={t.id} className="hover:bg-white/5 transition-colors">\
                        <td className="px-6 py-4 font-medium">\
                          <div className="flex flex-col">\
                            <span className="text-white">{t.pair}</span>\
                            <span className={`text-[10px] font-bold uppercase ${t.direction === "bull" ? "text-emerald-400" : "text-rose-400"}`}>\
                              {t.direction} {t.type}\
                            </span>\
                          </div>\
                        </td>\
                        <td className="px-6 py-4">\
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${t.status === "open" ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"}`}>\
                            {t.status}\
                          </span>\
                        </td>\
                        <td className="px-6 py-4 font-mono text-right">\
                          <div className="flex flex-col">\
                            <span className="text-zinc-400 line-through text-xs">{t.entry}</span>\
                            <span className="text-white">{cp > 0 ? cp.toFixed(5) : "..."}</span>\
                          </div>\
                        </td>\
                        <td className={`px-6 py-4 font-mono font-bold text-right ${t.status === "open" ? (isProfitable ? "text-emerald-400" : "text-rose-400") : "text-zinc-500"}`}>\
                          {t.status === "open" && cp > 0 ? (\
                            <>{isProfitable ? "+" : ""}${finalPnl.toFixed(2)}</>\
                          ) : (\
                            "..."\
                          )}\
                        </td>\
                      </tr>\
                    )})\
                  )}\
                </tbody>\
              </table>\
            </div>\
          </Card>\
' components/PropFirmView.tsx

