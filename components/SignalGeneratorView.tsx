import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Terminal, Activity, Crosshair, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SignalGeneratorView() {
  const [logs, setLogs] = useState<any[]>([]);
  const [signals, setSignals] = useState<any[]>([]);
  const [trades, setTrades] = useState<any[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch('/api/auto-trade/prices');
        const data = await res.json();
        setPrices(data);
      } catch (e) {}
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const qSignals = query(collection(db, 'signals'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribeSignals = onSnapshot(qSignals, (snapshot) => {
      setSignals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("Firebase signal error", error);
    });
    
    const qLogs = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("Firebase log error", error);
    });

    const qTrades = query(collection(db, 'paper_trades'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribeTrades = onSnapshot(qTrades, (snapshot) => {
      setTrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("Firebase trade error", error);
    });

    return () => {
      unsubscribeSignals();
      unsubscribeLogs();
      unsubscribeTrades();
    };
  }, []);

    const scalpTrades = signals.filter(t => t.type === 'Scalp');
  const swingTrades = trades.filter(t => t.type === 'Swing');

  const TradeCard = ({ trade }: { trade: any }) => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      key={trade.id}
      className="p-4 rounded-xl bg-white/5 border border-white/10 relative overflow-hidden"
    >
      {trade.status === 'closed' && (
        <div className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${trade.outcome === 'TP hit' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'} rounded-bl-xl`}>
          {trade.outcome || 'Closed'}
        </div>
      )}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-white">{trade.pair}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${trade.direction === 'bull' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
            {trade.direction?.toUpperCase()}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${trade.status === 'open' ? 'border-amber-500/30 text-amber-400 bg-amber-500/10' : trade.status === 'pending' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' : 'border-gray-500/30 text-gray-400 bg-gray-500/10'}`}>
            {trade.status === 'open' ? 'OPEN' : trade.status === 'pending' ? 'PENDING LIMIT' : 'CLOSED'}
          </span>
        </div>
        <span className="text-xs text-gray-500">{new Date(trade.timestamp).toLocaleTimeString()}</span>
      </div>
      
      <div className="grid grid-cols-4 gap-2 mt-3 text-xs">
         <div>
           <div className="text-gray-500 mb-1">Entry</div>
           <div className="font-mono text-white">{trade.entry}</div>
         </div>
         <div>
           <div className="text-gray-500 mb-1">Stop Loss</div>
           <div className="font-mono text-rose-400">{trade.sl}</div>
         </div>
         <div>
           <div className="text-gray-500 mb-1">Take Profit</div>
           <div className="font-mono text-emerald-400">{trade.tp}</div>
         </div>
         {trade.status === 'open' && prices[trade.pair] && (
           <div>
             <div className="text-gray-500 mb-1">Live PnL</div>
             <div className={`font-mono ${
               (trade.direction === 'bull' ? prices[trade.pair] > trade.entry : prices[trade.pair] < trade.entry)
                 ? 'text-emerald-400'
                 : 'text-rose-400'
             }`}>
               {(() => {
                 const diff = trade.direction === 'bull' ? prices[trade.pair] - trade.entry : trade.entry - prices[trade.pair];
                 const pips = diff * (trade.pair.includes('JPY') ? 100 : 10000);
                 return `${pips >= 0 ? '+' : ''}${pips.toFixed(1)} pips`;
               })()}
             </div>
           </div>
         )}
      </div>
      
      <div className="mt-3 pt-3 border-t border-white/5 flex justify-between items-center text-xs">
          <span className="text-gray-400">Score: <span className="font-mono text-white">{trade.score}/10</span> | {trade.type}</span>
          {trade.status === 'closed' && trade.closePrice && (
             <span className="text-gray-400">Closed @ <span className="font-mono text-white">{trade.closePrice}</span></span>
          )}
          {trade.status === 'open' && prices[trade.pair] && (
             <span className="text-gray-400">Current: <span className="font-mono text-white">{prices[trade.pair]}</span></span>
          )}
      </div>
    </motion.div>
  );

  return (
    <div className="w-full max-w-[95%] mx-auto space-y-6 pt-[120px] pb-32 px-4 sm:px-6">
      <div className="flex items-center gap-4 border-b border-white/10 pb-6">
        <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20">
          <Terminal className="text-purple-400" size={32} />
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-white">Signal Generator</h1>
          <p className="text-gray-400 mt-1">Backend scanning and signal generation logs</p>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button 
            onClick={async () => {
              try {
                await fetch('/api/auto-trade/test-telegram', { method: 'POST' });
                alert('Test message sent to Telegram');
              } catch (e) {
                console.error(e);
              }
            }}
            className="px-4 py-2 text-sm bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 rounded-xl transition-colors border border-purple-500/30 font-medium"
          >
            Test Telegram
          </button>
          <button 
            onClick={async (e) => {
              const btn = e.currentTarget;
              const originalText = btn.innerText;
              btn.innerText = 'Scanning...';
              btn.disabled = true;
              try {
                await fetch('/api/auto-trade/scan', { method: 'POST' });
              } catch (e) {
                console.error(e);
              } finally {
                btn.innerText = originalText;
                btn.disabled = false;
              }
            }}
            className="px-4 py-2 text-sm bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-xl transition-colors border border-emerald-500/30 font-medium disabled:opacity-50"
          >
            Run Manual Scan
          </button>
                    <div className="flex items-center gap-2">
            {logs.length > 0 && (Date.now() - new Date(logs[0].timestamp).getTime() < 30000) && ((logs[0].message.includes('Scanning') || logs[0].message.includes('Running'))) ? (
               <>
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                 </span>
                 <span className="text-sm font-medium text-cyan-400 uppercase tracking-widest">{logs[0].message}</span>
               </>
            ) : (
               <>
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                 </span>
                 <span className="text-sm font-medium text-emerald-400 uppercase tracking-widest">SYSTEM IDLE</span>
               </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        
        {/* Scalp Section */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-3xl px-6 pb-6 pt-0 overflow-hidden flex flex-col h-[750px]">
          <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-2">
            <Crosshair className="text-emerald-400" size={20} />
            Scalp Setups
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            <AnimatePresence>
              {scalpTrades.length === 0 ? (
                <div className="text-center py-10 text-gray-500">Waiting for scalp setups...</div>
              ) : (
                scalpTrades.map((trade) => <TradeCard key={trade.id} trade={trade} />)
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Swing Section */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-3xl px-6 pb-6 pt-0 overflow-hidden flex flex-col h-[750px]">
          <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-2">
            <BarChart2 className="text-blue-400" size={20} />
            Swing Setups
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            <AnimatePresence>
              {swingTrades.length === 0 ? (
                <div className="text-center py-10 text-gray-500">Waiting for swing setups...</div>
              ) : (
                swingTrades.map((trade) => <TradeCard key={trade.id} trade={trade} />)
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* System Logs */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-3xl px-6 pb-6 pt-0 overflow-hidden flex flex-col h-[750px]">
          <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-2">
            <Terminal className="text-gray-400" size={20} />
            System Output
          </h2>
          <div className="flex-1 overflow-y-auto bg-black/40 rounded-xl p-4 font-mono text-sm sm:text-base custom-scrollbar">
            <AnimatePresence>
              {logs.length === 0 ? (
                <div className="text-gray-600">_waiting for output...</div>
              ) : (
                logs.map((log) => (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={log.id}
                    className="mb-2 break-all"
                  >
                    <span className="text-gray-500 mr-3">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={log.level === 'error' ? 'text-rose-400' : log.level === 'warn' ? 'text-yellow-400' : 'text-gray-300'}>
                      {log.message}
                    </span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}
