import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Clock, Zap, AlertTriangle, TrendingUp, Calendar, Filter, Search, ChevronRight, Activity, ArrowUpRight, ArrowDownRight, RefreshCcw, Landmark, LineChart, BarChart4, Hash, ShieldAlert, Folder, FolderOpen } from 'lucide-react';
import { NewsEvent } from '../types';

const MOCK_NEWS = [
  { title: 'Core CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '0.4%', forecast: '0.3%', previous: '0.4%', better: false },
  { title: 'CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '0.4%', forecast: '0.4%', previous: '0.4%', better: null },
  { title: 'BOJ Press Conference', impact: 'High', date: 'Tue', time: 'Tentative', currency: 'JPY' },
  { title: 'Unemployment Claims', impact: 'Medium', date: 'Wed', time: '07:00 PM', currency: 'USD', actual: '', forecast: '215K', previous: '211K' },
  { title: 'ECB Press Conference', impact: 'High', date: 'Thu', time: '07:15 PM', currency: 'EUR' },
  { title: 'Main Refinancing Rate', impact: 'High', date: 'Thu', time: '06:45 PM', currency: 'EUR', actual: '', forecast: '4.50%', previous: '4.50%' },
  { title: 'Retail Sales m/m', impact: 'Medium', date: 'Fri', time: '12:30 PM', currency: 'GBP', actual: '', forecast: '0.3%', previous: '0.0%' },
  { title: 'Building Permits', impact: 'Low', date: 'Fri', time: '07:00 PM', currency: 'USD', actual: '', forecast: '1.51M', previous: '1.49M' },
  { title: 'Non-Farm Employment Change', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '', forecast: '180K', previous: '275K' },
  { title: 'Unemployment Rate', impact: 'High', date: 'Tue', time: '07:00 PM', currency: 'USD', actual: '', forecast: '3.9%', previous: '3.9%' },
  { title: 'RBA Cash Rate', impact: 'Medium', date: 'Wed', time: '10:00 AM', currency: 'AUD', actual: '', forecast: '4.35%', previous: '4.35%' },
  { title: 'BOC Rate Decision', impact: 'High', date: 'Thu', time: '08:30 PM', currency: 'CAD', actual: '', forecast: '5.00%', previous: '5.00%' },
  { title: 'SNB Rate Decision', impact: 'Medium', date: 'Fri', time: '02:00 PM', currency: 'CHF', actual: '', forecast: '1.50%', previous: '1.75%' },
  { title: 'RBNZ Rate Decision', impact: 'High', date: 'Mon', time: '07:30 AM', currency: 'NZD', actual: '', forecast: '5.50%', previous: '5.50%' },
];

const CURRENCY_HEATMAP = [
  { pair: 'EURUSD', change: '+0.45%', up: true, price: '1.0945' },
  { pair: 'GBPUSD', change: '+0.21%', up: true, price: '1.2678' },
  { pair: 'USDJPY', change: '-0.15%', up: false, price: '147.85' },
  { pair: 'AUDUSD', change: '+0.65%', up: true, price: '0.6540' },
  { pair: 'USDCAD', change: '-0.30%', up: false, price: '1.3450' },
  { pair: 'USDCHF', change: '-0.10%', up: false, price: '0.8820' },
  { pair: 'NZDUSD', change: '+0.50%', up: true, price: '0.6120' },
];

const CENTRAL_BANKS = [
  { bank: 'Federal Reserve (FED)', rate: '5.50%', nextMeeting: 'Mar 20' },
  { bank: 'European Central Bank (ECB)', rate: '4.50%', nextMeeting: 'Apr 11' },
  { bank: 'Bank of England (BOE)', rate: '5.25%', nextMeeting: 'Mar 21' },
  { bank: 'Bank of Japan (BOJ)', rate: '-0.10%', nextMeeting: 'Mar 19' },
  { bank: 'Reserve Bank of Australia', rate: '4.35%', nextMeeting: 'Mar 19' },
];

export const NewsView: React.FC<{ isLiteMode?: boolean }> = ({ isLiteMode = false }) => {
  const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'>('Mon');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'Calendar' | 'Market' | 'CentralBanks' | 'COT'>('Calendar');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const filteredNews = MOCK_NEWS.filter(news => {
    if (dateFilter !== 'All' && news.date !== dateFilter) return false;
    if (filter !== 'All' && news.impact !== filter) return false;
    if (currencyFilter !== 'All' && news.currency !== currencyFilter) return false;
    if (searchQuery && !news.title.toLowerCase().includes(searchQuery.toLowerCase()) && !news.currency.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High': return 'text-red-500';
      case 'Medium': return 'text-yellow-500';
      case 'Low': return 'text-emerald-500';
      default: return 'text-zinc-500';
    }
  };

  const currencies = ['All', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD'];
  const days = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const impacts = ['All', 'High', 'Medium', 'Low'];

  return (
    <div className="h-full w-full bg-[#000000] text-zinc-100 overflow-y-auto custom-scrollbar font-sans relative">
      
      <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-indigo-900/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-rose-900/5 rounded-full blur-[150px] pointer-events-none"></div>
      
      {/* Container - Ensure it is full width */}
      <div className="w-full px-2 sm:px-4 md:px-8 py-8 relative z-10 flex flex-col min-h-full">
        
        {/* Header */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8 border-b border-white/5 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
                <Globe size={28} className="text-indigo-500" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-none mb-1">Global Macro</h1>
                <p className="text-zinc-400 font-medium text-sm">Institutional Forex Insights & Economic Calendar (Times in IST)</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
             <div className="flex bg-[#121214] p-1 rounded-xl border border-white/5 w-full sm:w-auto overflow-x-auto custom-scrollbar">
                <button 
                  onClick={() => setActiveTab('Calendar')} 
                  className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'Calendar' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <Calendar size={16} /> Calendar
                </button>
                <button 
                  onClick={() => setActiveTab('Market')} 
                  className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'Market' ? 'bg-emerald-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <LineChart size={16} /> Heatmap
                </button>
                <button 
                  onClick={() => setActiveTab('CentralBanks')} 
                  className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'CentralBanks' ? 'bg-rose-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <Landmark size={16} /> Central Banks
                </button>
                <button 
                  onClick={() => setActiveTab('COT')} 
                  className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'COT' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <BarChart4 size={16} /> COT Data
                </button>
             </div>
          </div>
        </div>

        {activeTab === 'Calendar' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6 w-full flex-1">
            
            {/* Filters Row */}
            <div className="flex flex-col gap-4">
              
              {/* Day Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar w-full">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mr-2 shrink-0">Day</span>
                {days.map(d => (
                  <button
                    key={d}
                    onClick={() => setDateFilter(d as any)}
                    className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-2 shrink-0 ${
                      dateFilter === d 
                        ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]'
                        : 'bg-[#121214] border border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Calendar size={14} />
                    {d}
                  </button>
                ))}
              </div>

              {/* Currency Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar w-full">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mr-2 shrink-0">Pair</span>
                {currencies.map(c => (
                  <button
                    key={c}
                    onClick={() => setCurrencyFilter(c)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all shrink-0 ${
                      currencyFilter === c 
                        ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                        : 'bg-[#121214] border border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                
                {/* Impact Filter */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar w-full sm:w-auto">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mr-2 shrink-0">Impact</span>
                  {impacts.map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f as any)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-2 shrink-0 ${
                        filter === f 
                          ? 'bg-zinc-800 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]'
                          : 'bg-[#121214] border border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {f === 'High' && <Folder size={14} className="text-red-500 fill-red-500" />}
                      {f === 'Medium' && <Folder size={14} className="text-yellow-500 fill-yellow-500" />}
                      {f === 'Low' && <Folder size={14} className="text-emerald-500 fill-emerald-500" />}
                      {f === 'All' && <Folder size={14} />}
                      {f}
                    </button>
                  ))}
                </div>

                {/* Search */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                      <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input 
                        type="text" 
                        placeholder="Search events..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#121214] border border-white/5 rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                      />
                  </div>
                  <button 
                      onClick={handleRefresh}
                      className="p-2.5 bg-[#121214] border border-white/5 rounded-xl hover:bg-white/5 transition-colors group shrink-0"
                    >
                      <RefreshCcw size={18} className={`text-zinc-400 group-hover:text-indigo-400 ${isRefreshing ? 'animate-spin text-indigo-400' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="space-y-3 pb-20 w-full">
              {filteredNews.length > 0 ? filteredNews.map((news, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={i}
                  className="bg-[#0a0a0a] border border-white/5 hover:border-white/10 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors group w-full"
                >
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    {/* Date/Time Block */}
                    <div className="w-16 h-16 shrink-0 rounded-2xl flex flex-col items-center justify-center font-bold font-mono border border-white/10 bg-white/5 relative overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-1/3 bg-black/40 flex items-center justify-center">
                         <span className="text-[9px] uppercase tracking-widest text-zinc-400">{news.date}</span>
                      </div>
                      <div className="flex flex-col items-center justify-center pt-4">
                        <span className="text-sm leading-none">{news.time.split(' ')[0]}</span>
                        <span className="text-[10px] uppercase opacity-70 mt-1">{news.time.split(' ')[1] || ''} {news.time !== 'Tentative' && news.time !== 'All Day' ? 'IST' : ''}</span>
                      </div>
                    </div>
                    
                    {/* Currency and Folder */}
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center justify-center">
                        <Folder className={`w-8 h-8 ${getImpactColor(news.impact)} fill-current`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1.5">
                          <span className="text-xs font-black px-2 py-0.5 rounded bg-white/5 text-white border border-white/10 shadow-sm">{news.currency}</span>
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{news.impact} Impact</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-zinc-200 group-hover:text-indigo-400 transition-colors line-clamp-2 md:line-clamp-1">{news.title}</h3>
                      </div>
                    </div>
                  </div>

                                                      {/* Actual/Forecast/Previous Data */}
                  <div className="flex items-center gap-4 md:gap-8 md:pl-6 md:border-l border-white/5 ml-20 md:ml-0 bg-black/20 md:bg-transparent p-3 md:p-0 rounded-xl w-full md:w-auto overflow-x-auto custom-scrollbar">
                    
                    <button className="hidden md:flex p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-indigo-400 transition-colors tooltip-trigger" title="Open Details">
                      <FolderOpen size={16} />
                    </button>

                    {news.actual !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Actual</div>
                        <div className={`font-mono text-sm md:text-base font-bold ${news.better === true ? 'text-emerald-400' : news.better === false ? 'text-rose-400' : 'text-zinc-300'}`}>{news.actual || '-'}</div>
                      </div>
                    ) : null}
                    
                    {news.forecast !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0 w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Forecast</div>
                        <div className="font-mono text-sm md:text-base text-zinc-400 font-bold">{news.forecast || '-'}</div>
                      </div>
                    ) : null}

                    {news.previous !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0 w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Previous</div>
                        <div className="font-mono text-sm md:text-base text-zinc-500">{news.previous || '-'}</div>
                      </div>
                    ) : null}

                    <button className="hidden md:flex p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-indigo-400 transition-colors tooltip-trigger" title="Open Graph">
                      <BarChart4 size={16} />
                    </button>
                  </div>
                </motion.div>
              )) : (
                <div className="py-20 text-center border border-white/5 border-dashed rounded-3xl bg-white/[0.01]">
                   <Calendar size={48} className="mx-auto text-zinc-700 mb-4" />
                   <h3 className="text-lg font-bold text-zinc-300">No events found</h3>
                   <p className="text-zinc-500 mt-2">Adjust your filters or search query.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'Market' && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8 flex-1">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-4 w-full">
               {CURRENCY_HEATMAP.map((item, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${item.up ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                    <div className="text-sm font-black text-white mb-2">{item.pair}</div>
                    <div className="font-mono text-lg font-bold text-white mb-1">{item.price}</div>
                    <div className={`text-xs font-bold flex items-center gap-1 ${item.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {item.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {item.change}
                    </div>
                  </div>
               ))}
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
               <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6">
                 <div className="flex items-center gap-3 mb-6">
                    <BarChart4 size={20} className="text-indigo-400" />
                    <h3 className="text-lg font-black text-white uppercase tracking-widest">Retail vs Institutional Sentiment</h3>
                 </div>
                 
                 <div className="space-y-6">
                    {['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD'].map((pair, i) => (
                      <div key={pair}>
                        <div className="flex justify-between text-sm font-bold text-zinc-400 mb-2">
                          <span>{pair}</span>
                          <div className="flex gap-4">
                            <span className="text-rose-400">Retail: {60 + i * 5}% Long</span>
                            <span className="text-emerald-400">Smart: {60 + i * 5}% Short</span>
                          </div>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full flex overflow-hidden">
                          <div className="bg-rose-500 h-full" style={{ width: `${60 + i * 5}%` }}></div>
                          <div className="bg-emerald-500 h-full" style={{ width: `${40 - i * 5}%` }}></div>
                        </div>
                      </div>
                    ))}
                 </div>
               </div>
               
               <div className="bg-gradient-to-br from-[#0a0a0a] to-zinc-900 border border-white/5 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <ShieldAlert size={20} className="text-amber-400" />
                      <h3 className="text-lg font-black text-white uppercase tracking-widest">Market Volatility Drivers</h3>
                    </div>
                  </div>
                  
                  <ul className="space-y-4">
                    <li className="flex items-start gap-4 p-4 bg-black/40 rounded-xl border border-white/5">
                      <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><AlertTriangle size={16} /></div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Middle East Geopolitical Tensions</h4>
                        <p className="text-xs text-zinc-400 mt-1">Driving safe-haven flows into USD and Gold. Oil prices fluctuating.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-4 p-4 bg-black/40 rounded-xl border border-white/5">
                      <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500"><TrendingUp size={16} /></div>
                      <div>
                        <h4 className="text-sm font-bold text-white">US Inflation Stickiness</h4>
                        <p className="text-xs text-zinc-400 mt-1">CPI beats expectations, pushing Fed rate cut expectations further into Q3.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-4 p-4 bg-black/40 rounded-xl border border-white/5">
                      <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500"><Activity size={16} /></div>
                      <div>
                        <h4 className="text-sm font-bold text-white">BOJ Yield Curve Control Exit</h4>
                        <p className="text-xs text-zinc-400 mt-1">Speculation mounts on Japan exiting negative interest rates next week.</p>
                      </div>
                    </li>
                  </ul>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'CentralBanks' && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
               {CENTRAL_BANKS.map((bank, i) => (
                 <div key={i} className="bg-[#0a0a0a] border border-white/5 hover:border-rose-500/30 rounded-3xl p-6 transition-all group relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl group-hover:bg-rose-500/10 transition-colors"></div>
                    <div className="flex items-start justify-between mb-8 relative z-10">
                      <div className="p-3 bg-rose-500/10 rounded-xl border border-purple-500/20 text-rose-400">
                        <Landmark size={24} />
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Current Rate</div>
                        <div className="text-2xl font-mono font-black text-white">{bank.rate}</div>
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-bold text-zinc-200 mb-6 relative z-10">{bank.bank}</h3>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                      <span className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-2"><Calendar size={14}/> Next Meeting</span>
                      <span className="text-sm font-bold text-rose-400">{bank.nextMeeting}</span>
                    </div>
                 </div>
               ))}
            </div>
          </motion.div>
        )}
      
        {activeTab === 'COT' && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 w-full">
            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 w-full">
              <div className="flex items-center gap-3 mb-8">
                 <BarChart4 size={24} className="text-indigo-400" />
                 <div>
                   <h3 className="text-xl font-black text-white uppercase tracking-widest leading-none mb-1">Commitment of Traders (COT)</h3>
                   <p className="text-sm text-zinc-500 font-medium">Institutional positioning data (Non-Commercials)</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 w-full">
                 {[
                   { asset: 'EUR', long: '210,450', short: '145,200', net: '+65,250', sentiment: 'Bullish' },
                   { asset: 'GBP', long: '75,300', short: '42,100', net: '+33,200', sentiment: 'Bullish' },
                   { asset: 'JPY', long: '25,100', short: '185,400', net: '-160,300', sentiment: 'Bearish' },
                   { asset: 'CHF', long: '12,400', short: '45,600', net: '-33,200', sentiment: 'Bearish' },
                   { asset: 'AUD', long: '45,200', short: '95,800', net: '-50,600', sentiment: 'Bearish' },
                   { asset: 'CAD', long: '35,100', short: '48,200', net: '-13,100', sentiment: 'Neutral' },
                   { asset: 'GOLD', long: '310,500', short: '85,400', net: '+225,100', sentiment: 'Strong Bullish' },
                   { asset: 'OIL', long: '280,100', short: '110,500', net: '+169,600', sentiment: 'Bullish' },
                 ].map((cot, i) => (
                   <div key={i} className="p-5 bg-[#121214] border border-white/5 rounded-2xl w-full">
                     <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/5">
                        <span className="text-lg font-black text-white">{cot.asset}</span>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${cot.sentiment.includes('Bullish') ? 'bg-emerald-500/10 text-emerald-400' : cot.sentiment.includes('Bearish') ? 'bg-rose-500/10 text-rose-400' : 'bg-zinc-500/10 text-zinc-400'}`}>
                          {cot.sentiment}
                        </span>
                     </div>
                     <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 font-medium">Long Contracts</span>
                          <span className="text-white font-mono">{cot.long}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 font-medium">Short Contracts</span>
                          <span className="text-white font-mono">{cot.short}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 mt-2 border-t border-white/5">
                          <span className="text-zinc-500 font-bold">Net Positioning</span>
                          <span className={`font-mono font-bold ${cot.net.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{cot.net}</span>
                        </div>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default NewsView;
