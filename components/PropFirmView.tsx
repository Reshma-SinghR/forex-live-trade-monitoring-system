import React, { useState, useMemo, useEffect } from 'react';
import { Building2, DollarSign, Activity, Target, AlertTriangle, TrendingDown, History, BarChart3, Plus, Minus, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { db } from '../lib/firebase';
import { collection, doc, onSnapshot, setDoc, addDoc, query, orderBy, deleteDoc, getDocs, serverTimestamp, getDoc, where } from 'firebase/firestore';

const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-black/30 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl ${className}`}>
    {children}
  </div>
);

const PROP_FIRMS = [
  { id: 'ftmo', name: 'FTMO', maxDailyLoss: 5, maxLoss: 10, target: 10 },
  { id: 'goat', name: 'Goat Funded Trader', maxDailyLoss: 4, maxLoss: 8, target: 8 },
  { id: 'tft', name: 'The Funded Trader', maxDailyLoss: 5, maxLoss: 10, target: 10 },
  { id: 'mff', name: 'My Forex Funds', maxDailyLoss: 5, maxLoss: 12, target: 8 },
  { id: 'fundednext', name: 'FundedNext', maxDailyLoss: 5, maxLoss: 10, target: 8 },
  { id: 'alpha', name: 'Alpha Capital Group', maxDailyLoss: 5, maxLoss: 10, target: 8 },
  { id: 'fundingpips', name: 'Funding Pips', maxDailyLoss: 5, maxLoss: 10, target: 8 },
  { id: 'maven', name: 'Maven Trading', maxDailyLoss: 5, maxLoss: 10, target: 9 },
  { id: 'custom', name: 'Custom Firm', maxDailyLoss: 5, maxLoss: 10, target: 10 },
];

interface TradeResult {
  id: string;
  pnl: number;
  balanceAfter: number;
  date: string;
  createdAt: any;
  type?: string;
}

export default function PropFirmView() {
  const [initialBalance, setInitialBalance] = useState<number>(5000);
  const [selectedFirmId, setSelectedFirmId] = useState('goat');
  const [tradeHistory, setTradeHistory] = useState<TradeResult[]>([]);
  const [customPnl, setCustomPnl] = useState<string>('');
  const [isReady, setIsReady] = useState(false);
  const [activeTrades, setActiveTrades] = useState<any[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<'Combined' | 'Scalp' | 'Swing'>('Combined');

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/ws/oanda`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "PRICE" && data.instrument) {
          const price = parseFloat(data.closeoutBid);
          setPrices(prev => ({ ...prev, [data.instrument]: price }));
        }
      } catch (e) {}
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    const activeQuery = query(collection(db, "paper_trades"), where("status", "in", ["open", "pending"]));
    const unsubActive = onSnapshot(activeQuery, (snapshot) => {
      setActiveTrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubActive();
  }, []);

  const floatingPnl = useMemo(() => {
    return activeTrades.reduce((sum, t) => {
      if (t.status !== "open") return sum;
      const cp = prices[t.pair];
      if (!cp) return sum;
      let diff = t.direction === "bull" ? (cp - t.entry) : (t.entry - cp);
      let units = (t.pair?.includes("XAU") || t.pair?.includes("GOLD")) ? 10 : 30000;
      let pnl = t.pair?.includes("JPY") ? ((diff * units) / cp) : (diff * units);
      let commission = ((t.pair?.includes("XAU") || t.pair?.includes("GOLD")) ? 0.10 : 0.30) * 6;
      return sum + (pnl - commission);
    }, 0);
  }, [activeTrades, prices]);


  useEffect(() => {
    // Setup initial document if doesn't exist, otherwise subscribe
    const initializeConfig = async () => {
      try {
        const configRef = doc(db, 'config', 'default');
        const snap = await getDoc(configRef);
        if (!snap.exists()) {
          await setDoc(configRef, { initialBalance: 5000, selectedFirmId: 'goat' });
        }
      } catch (e) {
        console.warn("Failed to initialize config:", e);
      }
    };
    initializeConfig();

    const unsubConfig = onSnapshot(doc(db, 'config', 'default'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setInitialBalance(data.initialBalance ?? 5000);
        setSelectedFirmId(data.selectedFirmId ?? 'goat');
      } else {
        // Document doesn't exist yet, we still need to unlock the UI
        setDoc(doc(db, 'config', 'default'), {
          initialBalance: 5000,
          selectedFirmId: 'goat'
        }, { merge: true }).catch(console.error);
      }
      setIsReady(true);
    }, (error) => {
      console.error("Firebase config error:", error);
      setIsReady(true); // Unlock UI even if there's a permission error
    });

    const tradesQuery = query(collection(db, 'trades'), orderBy('createdAt', 'desc'));
    const unsubTrades = onSnapshot(tradesQuery, (snapshot) => {
      const trades: TradeResult[] = [];
      snapshot.forEach(doc => {
        trades.push({ id: doc.id, ...doc.data() } as TradeResult);
      });
      setTradeHistory(trades);
    });

    return () => {
      unsubConfig();
      unsubTrades();
    };
  }, []);

  const updateConfig = async (updates: { initialBalance?: number, selectedFirmId?: string }) => {
    if (!isReady) return;
    await setDoc(doc(db, 'config', 'default'), updates, { merge: true });
  };

  
  const { filteredHistory, chartData } = useMemo(() => {
    let history = tradeHistory;
    if (activeTab !== 'Combined') {
      history = tradeHistory.filter(t => t.type === activeTab);
    }
    const chronological = [...history].reverse();
    let acc = initialBalance;
    const data = [{ trade: 0, balance: initialBalance, date: "Start" }];
    
    chronological.forEach((t, i) => {
      acc += (t.pnl || 0);
      data.push({
        trade: i + 1,
        balance: acc,
        date: t.date
      });
    });

    if (activeTrades.length > 0 || history.length > 0) {
      data.push({
        trade: data.length,
        balance: acc + floatingPnl,
        date: "Now"
      });
    }

    return { filteredHistory: history, chartData: data };
  }, [tradeHistory, activeTab, initialBalance, activeTrades, floatingPnl]);

  const selectedFirm = PROP_FIRMS.find(f => f.id === selectedFirmId) || PROP_FIRMS[0];

  const currentBalance = initialBalance + filteredHistory.reduce((sum, t) => sum + (t.pnl || 0), 0) + floatingPnl;

  const maxLossAmount = initialBalance * (selectedFirm.maxLoss / 100);
  const maxDailyLossAmount = initialBalance * (selectedFirm.maxDailyLoss / 100);
  const targetAmount = initialBalance * (selectedFirm.target / 100);

  const targetBalance = initialBalance + targetAmount;
  const maxLossLimit = initialBalance - maxLossAmount;
  const dailyLossLimit = initialBalance - maxDailyLossAmount;

  const minBalance = filteredHistory.length > 0 ? Math.min(initialBalance, ...filteredHistory.map(t => t.balanceAfter)) : initialBalance;

  const isPassed = currentBalance >= targetBalance;
  const isFailed = minBalance <= maxLossLimit || currentBalance <= dailyLossLimit;
  
  let status: 'in_progress' | 'passed' | 'failed' = 'in_progress';
  if (isFailed) status = 'failed';
  else if (isPassed) status = 'passed';

  

  const handleSimulateTrade = async (amount?: number) => {
    if (status !== 'in_progress') return;
    
    const pnl = amount !== undefined ? amount : Number(customPnl);
    if (isNaN(pnl) || (amount === undefined && !customPnl)) return;

    const newBalance = currentBalance + pnl;
    
    const newTrade = {
      pnl,
      balanceAfter: newBalance,
      date: new Date().toLocaleTimeString(),
      createdAt: new Date().toISOString()
    };

    setCustomPnl('');
    await addDoc(collection(db, 'trades'), newTrade);
  };

  const fetchPricesREST = async () => {
    try {
      const res = await fetch("/api/auto-trade/prices");
      const data = await res.json();
      setPrices(prev => ({ ...prev, ...data }));
    } catch (e) {}
  };

  const resetChallenge = async () => {
    setCustomPnl('');
    // Delete all trades
    const querySnapshot = await getDocs(collection(db, 'trades'));
    const deletePromises = querySnapshot.docs.map(docSnap => deleteDoc(doc(db, 'trades', docSnap.id)));
    const paperSnapshot = await getDocs(collection(db, "paper_trades"));
    const paperPromises = paperSnapshot.docs.map(docSnap => deleteDoc(doc(db, "paper_trades", docSnap.id)));
    await Promise.all(paperPromises);
    await Promise.all(deletePromises);
  };

  const totalTrades = filteredHistory.length;
  const winningTrades = filteredHistory.filter(t => t.pnl > 0).length;
  const losingTrades = filteredHistory.filter(t => t.pnl < 0).length;
  const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : '0.0';
  
  const grossProfit = filteredHistory.filter(t => t.pnl > 0).reduce((sum, t) => sum + (t.pnl || 0), 0);
  const grossLoss = Math.abs(filteredHistory.filter(t => t.pnl < 0).reduce((sum, t) => sum + (t.pnl || 0), 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : (grossProfit > 0 ? '∞' : '0.00');

  const overallDrawdownPct = Math.max(0, ((initialBalance - currentBalance) / maxLossAmount) * 100);
  const targetProgressPct = Math.max(0, Math.min(100, ((currentBalance - initialBalance) / targetAmount) * 100));

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-0 pb-8 space-y-6 flex-1 w-full h-full min-h-0 bg-black/20 backdrop-blur-md text-zinc-100 relative overflow-x-hidden overflow-y-auto">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Building2 className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-light tracking-tight text-white">ProForm <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Simulator</span></h1>
          </div>
          <p className="text-sm font-medium text-zinc-400 ml-1">Professional Prop Firm Challenge Dashboard</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4 bg-[#050505]/50 p-2 rounded-2xl border border-white/10 backdrop-blur-md">
          <select 
            className="bg-black/20 backdrop-blur-md text-white font-medium text-sm py-2 px-4 outline-none cursor-pointer appearance-none border-r border-white/10"
            value={selectedFirmId}
            onChange={async (e) => {
              const val = e.target.value;
              setSelectedFirmId(val);
              await updateConfig({ selectedFirmId: val });
            }}
          >
            {PROP_FIRMS.map(f => <option key={f.id} value={f.id} className="bg-[#050505]">{f.name}</option>)}
          </select>
          <div className="flex items-center gap-2 px-4">
            <DollarSign className="w-4 h-4 text-zinc-400" />
            <input 
              type="number"
              className="bg-black/20 backdrop-blur-md text-white font-mono font-medium text-sm w-24 outline-none"
              value={initialBalance}
              onChange={async (e) => {
                const val = Number(e.target.value);
                setInitialBalance(val);
                await updateConfig({ initialBalance: val });
              }}
            />
          </div>
          <button onClick={resetChallenge} className="p-2 text-zinc-400 hover:text-white transition-colors rounded-xl hover:bg-white/10">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="text-sm font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2">Current Equity <button onClick={fetchPricesREST} className="p-1 hover:bg-white/10 rounded"><RefreshCw className="w-3 h-3"/></button></div>
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <div className={`text-3xl font-light font-mono tracking-tight ${currentBalance >= initialBalance ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-sm text-zinc-500">
            {currentBalance >= initialBalance ? '+' : '-'}${Math.abs(currentBalance - initialBalance).toLocaleString()} from start
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Profit Target</div>
            <Target className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-2xl font-light font-mono tracking-tight text-white mb-3">
            ${targetBalance.toLocaleString()}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-zinc-400 font-mono">
              <span>Progress</span>
              <span className="text-emerald-400">{targetProgressPct.toFixed(1)}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500" style={{ width: `${targetProgressPct}%` }} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Daily Loss Limit</div>
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-2xl font-light font-mono tracking-tight text-white mb-3">
            ${dailyLossLimit.toLocaleString()}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-zinc-400 font-mono">
              <span>Allowance</span>
              <span className="text-amber-400">{selectedFirm.maxDailyLoss}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500" style={{ width: `0%` }} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Max Overall Loss</div>
            <TrendingDown className="w-5 h-5 text-rose-400" />
          </div>
          <div className="text-2xl font-light font-mono tracking-tight text-white mb-3">
            ${maxLossLimit.toLocaleString()}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-zinc-400 font-mono">
              <span>Risk Used</span>
              <span className="text-rose-400">{Math.min(100, overallDrawdownPct).toFixed(1)}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all duration-500" style={{ width: `${Math.min(100, overallDrawdownPct)}%` }} />
            </div>
          </div>
        </Card>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side - Chart & Table */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 h-[400px] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-medium text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Equity Curve
              </h2>
              {status !== 'in_progress' && (
                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${status === 'passed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  {status === 'passed' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {status === 'passed' ? 'Challenge Passed' : 'Challenge Failed'}
                </div>
              )}
            </div>
            
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={currentBalance >= initialBalance ? '#10b981' : '#6366f1'} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={currentBalance >= initialBalance ? '#10b981' : '#6366f1'} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
                  <XAxis dataKey="trade" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    domain={['auto', 'auto']}
                    tickFormatter={(value) => `$${(value || 0).toLocaleString()}`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(51, 65, 85, 0.5)', borderRadius: '12px', color: '#f8fafc' }}
                    itemStyle={{ color: '#818cf8', fontWeight: 600, fontFamily: 'monospace' }}
                    formatter={(value: number) => [`$${(value || 0).toLocaleString()}`, 'Equity']}
                    labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                  />
                  <ReferenceLine y={initialBalance} stroke="#64748b" strokeDasharray="3 3" opacity={0.5} />
                  <ReferenceLine y={targetBalance} stroke="#10b981" strokeDasharray="3 3" opacity={0.5} />
                  <ReferenceLine y={maxLossLimit} stroke="#f43f5e" strokeDasharray="3 3" opacity={0.5} />
                  <Area 
                    type="monotone" 
                    dataKey="balance" 
                    stroke={currentBalance >= initialBalance ? '#10b981' : '#6366f1'} 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorBalance)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden mb-6">
            <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
              <h3 className="font-medium text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                Active Setups (Automation)
              </h3>
              <span className="bg-indigo-500/10 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/20">
                {activeTrades.length} Active
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-black/40 text-zinc-400">
                  <tr>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Pair / Type</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Entry / Price</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Floating PnL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-zinc-300">
                  {activeTrades.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-zinc-500">
                        Scanning markets...
                      </td>
                    </tr>
                  ) : (
                    activeTrades.map((t) => {
                      const cp = prices[t.pair] || 0;
                      let diff = t.direction === "bull" ? (cp - t.entry) : (t.entry - cp);
                      let units = (t.pair?.includes("XAU") || t.pair?.includes("GOLD")) ? 10 : 30000;
                      let pnl = t.pair?.includes("JPY") ? ((diff * units) / cp) : (diff * units);
                      let commission = ((t.pair?.includes("XAU") || t.pair?.includes("GOLD")) ? 0.10 : 0.30) * 6;
                      let finalPnl = t.status === "pending" ? 0 : (pnl - commission);
                      let isProfitable = finalPnl >= 0;
                      return (
                      <tr key={t.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium">
                          <div className="flex flex-col">
                            <span className="text-white">{t.pair}</span>
                            <span className={`text-[10px] font-bold uppercase ${t.direction === "bull" ? "text-emerald-400" : "text-rose-400"}`}>
                              {t.direction} {t.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${t.status === "open" ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-right">
                          <div className="flex flex-col items-end">
                            {t.status === "pending" ? (
                              <>
                                <span className="text-amber-400 text-xs">Limit: {t.entry}</span>
                                <span className="text-white">Live: {cp > 0 ? cp.toFixed(5) : "..."}</span>
                              </>
                            ) : (
                              <>
                                <span className="text-zinc-400 line-through text-xs">Entry: {t.entry}</span>
                                <span className="text-white">Live: {cp > 0 ? cp.toFixed(5) : "..."}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className={`px-6 py-4 font-mono font-bold text-right ${t.status === "open" ? (isProfitable ? "text-emerald-400" : "text-rose-400") : "text-zinc-500"}`}>
                          {t.status === "open" && cp > 0 ? (
                            <>{isProfitable ? "+" : ""}${finalPnl.toFixed(2)}</>
                          ) : (
                            cp > 0 ? <span className="text-[10px] uppercase font-normal text-amber-400/70">{Math.abs(cp - t.entry).toFixed(5)} away</span> : "..."
                          )}
                        </td>
                      </tr>
                    )})
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
              <h3 className="font-medium text-white flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" />
                Trade History
              </h3>
              <span className="bg-indigo-500/10 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/20">
                {filteredHistory.length} Trades
              </span>
            </div>
            
            <div className="overflow-x-auto max-h-[400px]">
              <table className="w-full text-left text-sm">
                <thead className="bg-black/40 text-zinc-400 sticky top-0 backdrop-blur-md">
                  <tr>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Trade #</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider">Time</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Result</th>
                    <th className="px-6 py-4 font-medium text-xs uppercase tracking-wider text-right">Equity After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-zinc-300">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center text-zinc-500">
                        <Activity className="w-8 h-8 text-zinc-600 mb-3 mx-auto opacity-50" />
                        <p>No trades logged yet.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((trade, idx) => (
                      <tr key={trade.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-mono font-medium text-zinc-400">#{filteredHistory.length - idx}</td>
                        <td className="px-6 py-4 text-zinc-400">{trade.date}</td>
                        <td className={`px-6 py-4 font-mono font-medium text-right ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {trade.pnl >= 0 ? '+' : ''}${trade.pnl?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 font-mono text-white text-right">
                          ${trade.balanceAfter?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Side - Simulator & Stats */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-medium text-white flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-indigo-400" />
              Add Trade Result
            </h2>
            
            <div className="space-y-6">
              <div className="relative">
                <DollarSign className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="number"
                  placeholder="Enter P&L (e.g. 500 or -200)"
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white font-mono text-lg focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
                  value={customPnl}
                  onChange={(e) => setCustomPnl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSimulateTrade();
                  }}
                  disabled={status !== 'in_progress'}
                />
              </div>
              
              <button 
                onClick={() => handleSimulateTrade()}
                disabled={status !== 'in_progress' || !customPnl}
                className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl transition-colors shadow-[0_0_20px_-5px_rgba(99,102,241,0.4)]"
              >
                Log Trade
              </button>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <button 
                  onClick={() => handleSimulateTrade(500)}
                  disabled={status !== 'in_progress'}
                  className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl py-3 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> $500
                </button>
                <button 
                  onClick={() => handleSimulateTrade(-250)}
                  disabled={status !== 'in_progress'}
                  className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl py-3 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                >
                  <Minus className="w-4 h-4" /> $250
                </button>
                <button 
                  onClick={() => handleSimulateTrade(1500)}
                  disabled={status !== 'in_progress'}
                  className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl py-3 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> $1.5k
                </button>
                <button 
                  onClick={() => handleSimulateTrade(-800)}
                  disabled={status !== 'in_progress'}
                  className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl py-3 flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                >
                  <Minus className="w-4 h-4" /> $800
                </button>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-6">Performance Stats</h2>
            
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Win Rate</span>
                <span className="text-white font-mono font-medium">{winRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Profit Factor</span>
                <span className="text-white font-mono font-medium">{profitFactor}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Total Trades</span>
                <span className="text-white font-mono font-medium">{totalTrades}</span>
              </div>
              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-zinc-400">Winning Trades</span>
                  <span className="text-emerald-400 font-mono font-medium">{winningTrades}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-400">Losing Trades</span>
                  <span className="text-rose-400 font-mono font-medium">{losingTrades}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
