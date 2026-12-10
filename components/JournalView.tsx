
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { safeStorage, safeSession } from '../services/storage';

import { BookOpen, Camera, TrendingUp, TrendingDown, Plus, Trash2, Calendar as CalendarIcon, Hash, Tag, FileText, Clock, CheckCircle2, Search, Zap, DollarSign, ChevronLeft, ChevronRight, X, Percent, Activity, Layers, ArrowLeft, MoreHorizontal, Sparkles, Monitor, Smartphone, Image as ImageIcon, Play, Flag, Folder, Download } from 'lucide-react';
import { Trade, TradeType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface JournalViewProps {
  trades: Trade[];
  onAddTrade: (trade: any) => void;
  onDeleteTrade: (id: string) => void;
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  category: string;
  isRoutine?: boolean;
}

const STRATEGY_TAGS = ['SMC', 'Breakout', 'Reversal', 'Scalp', 'Swing', 'News', 'Algo', 'Manual'];
const QUICK_ASSETS = ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD', 'ETHUSD', 'US30', 'NAS100', 'USDCAD', 'AUDUSD'];
const CONTEXT_TAGS = ['Greedy', 'Luca', 'London', 'New York', 'Asian', 'Signal'];
const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const JournalView = React.memo(({ trades, onAddTrade, onDeleteTrade, isLiteMode = false }: JournalViewProps & { isLiteMode?: boolean }) => {
  // Navigation State
  const [viewMode, setViewMode] = useState<'calendar' | 'entry' | 'detail' | 'tasks'>('calendar');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const generateAiReview = async (trade: Trade) => {
      setIsReviewing(true);
      setAiReview(null);
      try {
          // Backend purged
          setAiReview("AI Review is disabled. Backend systems have been purged.");
      } catch (e) {
          setAiReview("Failed to generate AI review. Check connection.");
      } finally {
          setIsReviewing(false);
      }
  };

  // Tasks State
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = safeStorage.getItem('trading_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTaskPriority, setNewTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [newTaskCategory, setNewTaskCategory] = useState('General');
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    safeStorage.setItem('trading_tasks', JSON.stringify(tasks));
    
    // Check if all tasks are completed
    if (tasks.length > 0 && tasks.every(t => t.completed)) {
        setShowCelebration(true);
        const timer = setTimeout(() => setShowCelebration(false), isLiteMode ? 1500 : 3000);
        return () => clearTimeout(timer);
    }
  }, [tasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText.trim(),
      completed: false,
      dueDate: newTaskDate,
      priority: newTaskPriority,
      category: newTaskCategory
    };
    setTasks([...tasks, newTask]);
    setNewTaskText('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Form State
  const [newEntry, setNewEntry] = useState<Partial<Trade>>({
    pair: 'BTCUSD', type: 'Long', entryPrice: 0, exitPrice: 0, size: 0, pnl: 0, 
    status: 'Closed', notes: '', tags: [], mood: 'Zen', entryReason: '', exitReason: ''
  });

  // Specific Image Slots for Before/After
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const exportTearSheet = async () => {
      if (!reportRef.current) return;
      setIsExporting(true);
      try {
          const canvas = await html2canvas(reportRef.current, {
              backgroundColor: '#000000',
              scale: 2,
              useCORS: true,
              logging: false
          });

          const imgData = canvas.toDataURL('image/jpeg', 1.0);
          const pdf = new jsPDF({
              orientation: 'portrait',
              unit: 'mm',
              format: 'a4'
          });

          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          
          pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
          pdf.save(`Weekly_Tear_Sheet_${new Date().toISOString().split('T')[0]}.pdf`);
      } catch (err) {
          console.error("PDF Export failed:", err);
      } finally {
          setIsExporting(false);
      }
  };

  // --- CALENDAR LOGIC ---
  const getDaysInMonth = (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const days = new Date(year, month + 1, 0).getDate();
      let firstDay = new Date(year, month, 1).getDay();
      firstDay = firstDay === 0 ? 6 : firstDay - 1; // Mon start
      return { days, firstDay };
  };

  const { days, firstDay } = useMemo(() => getDaysInMonth(currentMonth), [currentMonth]);
  
  // Dynamic Row Calculation: Calculate exact weeks needed to stretch the grid
  const weeksCount = Math.ceil((days + firstDay) / 7);

  const changeMonth = (delta: number) => {
      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1));
  };

  const handleDateClick = (day: number) => {
      const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      setSelectedDate(newDate);
      setViewMode('entry');
  };

  const getDayTrades = (day: number) => {
      return trades.filter(t => {
          const d = new Date(t.timestamp);
          return d.getDate() === day && d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
      });
  };

  const getDayPnL = (dayTrades: Trade[]) => {
      if (dayTrades.length === 0) return null;
      return dayTrades.reduce((acc, t) => acc + ((t.pnl || 0) - (t.commission || 0) - (t.swap || 0)), 0);
  };

  // Monthly Stats
  const monthlyStats = useMemo(() => {
      const monthTrades = trades.filter(t => {
          const d = new Date(t.timestamp);
          return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
      });

      const totalPnL = monthTrades.reduce((acc, t) => acc + ((t.pnl || 0) - (t.commission || 0) - (t.swap || 0)), 0);
      const wins = monthTrades.filter(t => (t.pnl || 0) > 0).length;
      const total = monthTrades.length;
      const winRate = total > 0 ? (wins / total) * 100 : 0;
      
      return { totalPnL, winRate, totalTrades: total }; 
  }, [trades, currentMonth, days]);

    // --- FORM HANDLERS ---
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (type === 'before') setBeforeImage(reader.result as string);
            else setAfterImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
  
    const toggleTag = (tag: string) => {
        const current = newEntry.tags || [];
        if (current.includes(tag)) {
            setNewEntry({ ...newEntry, tags: current.filter(t => t !== tag) });
        } else {
            setNewEntry({ ...newEntry, tags: [...current, tag] });
        }
    };
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!newEntry.pair) {
          alert("Please enter a valid Asset Pair (e.g. BTCUSD)");
          return;
      }

      // Relaxed validation: Allow 0 prices if PnL is set, or just warn?
      // We'll just proceed. The user might be logging a simple PnL record.
      
      setIsSubmitting(true);
      const now = new Date();
      // Use selectedDate but current time
      const timestamp = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), now.getHours(), now.getMinutes()).getTime();
  
      // Combine images
      const images = [beforeImage, afterImage].filter(Boolean) as string[];
  
      setTimeout(() => {
          onAddTrade({ 
              ...newEntry as any, 
              images, 
              status: 'Closed', 
              timestamp, 
              closedTimestamp: timestamp,
              // Ensure numeric values
              entryPrice: Number(newEntry.entryPrice) || 0,
              exitPrice: Number(newEntry.exitPrice) || 0,
              size: Number(newEntry.size) || 0,
              pnl: Number(newEntry.pnl) || 0
          });

          setShowSuccess(true);
          setIsSubmitting(false);
          setTimeout(() => {
              setNewEntry({ pair: 'BTCUSD', type: 'Long', entryPrice: 0, exitPrice: 0, size: 0, pnl: 0, status: 'Closed', notes: '', tags: [], mood: 'Zen', entryReason: '', exitReason: '' });
              setBeforeImage(null);
              setAfterImage(null);
              setShowSuccess(false);
              setViewMode('calendar'); 
          }, 1000);
      }, 600);
    };

  const selectedDateTrades = trades.filter(t => {
      const d = new Date(t.timestamp);
      return d.getDate() === selectedDate.getDate() && d.getMonth() === selectedDate.getMonth() && d.getFullYear() === selectedDate.getFullYear();
  }).sort((a, b) => b.timestamp - a.timestamp);

  // --- SUB-COMPONENTS ---
  const HeaderStat = ({ label, value, type }: { label: string, value: string | number, type: 'pnl' | 'rate' | 'vol' }) => {
      // Glow colors based on type
      const glow = type === 'pnl' ? 'shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)]' : 
                   type === 'rate' ? 'shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]' : '';
      const border = type === 'pnl' ? 'border-emerald-500/20' : 
                     type === 'rate' ? 'border-indigo-500/20' : 'border-white/10';
      const bg = type === 'pnl' ? 'bg-emerald-950/20' : 
                 type === 'rate' ? 'bg-indigo-950/20' : 'bg-white/5';
      const text = type === 'pnl' ? 'text-emerald-400' : 
                   type === 'rate' ? 'text-white' : 'text-white';

      return (
          <div className={`flex flex-col px-5 py-2 rounded-2xl border ${border} ${bg} ${glow} min-w-[100px]`}>
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-0.5">{label}</span>
              <span className={`text-xl font-mono font-bold tracking-tight ${text}`}>{value}</span>
          </div>
  );

  };

  return (
    <div className="h-full w-full bg-black p-2 md:p-4 flex flex-col overflow-hidden relative font-sans" ref={reportRef}>
        
        {/* Background Ambient Glows */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-900/5 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-rose-900/5 rounded-full blur-[100px]"></div>
        </div>

        {/* --- HEADER SECTION --- */}
        <div className="shrink-0 flex flex-col md:flex-row justify-between items-end mb-3 gap-4 relative z-20 px-2 pt-2">
            
            {/* Title Group: Solid Month + Hollow Year */}
            <div className="flex items-baseline leading-none select-none">
                <h2 className="text-6xl md:text-7xl font-black text-white tracking-tighter drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]">
                    {currentMonth.toLocaleDateString('en-US', { month: 'long' })}
                </h2>
                <h2 
                    className="text-6xl md:text-7xl font-black tracking-tighter ml-2 md:ml-4 transition-all duration-500"
                    style={{ 
                        WebkitTextStroke: '1px rgba(255,255,255,0.15)', 
                        color: 'transparent' 
                    }}
                >
                    {currentMonth.getFullYear()}
                </h2>
            </div>

            {/* Controls Group */}
            <div className="flex items-center gap-3">
                <div className="hidden md:flex gap-3">
                    <HeaderStat 
                        label="Net PnL" 
                        value={`${monthlyStats.totalPnL >= 0 ? '+' : ''}${monthlyStats.totalPnL.toFixed(0)}`} 
                        type="pnl" 
                    />
                    <HeaderStat 
                        label="Win Rate" 
                        value={`${monthlyStats.winRate.toFixed(0)}%`} 
                        type="rate" 
                    />
                    <HeaderStat 
                        label="Volume" 
                        value={monthlyStats.totalTrades} 
                        type="vol" 
                    />
                </div>
                
                {/* Navigation Pills */}
                <div className="flex items-center gap-1 ml-2">
                    <button 
                        onClick={exportTearSheet}
                        disabled={isExporting}
                        className="h-12 px-4 rounded-2xl bg-[#0a0a0a] border border-white/10 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-all shadow-lg active:scale-95 mr-2"
                        title="Export Weekly Tear-Sheet"
                    >
                        <Download size={16} strokeWidth={3} className={isExporting ? "animate-bounce" : ""} />
                        <span className="hidden md:inline">{isExporting ? 'Exporting...' : 'Export'}</span>
                    </button>
                    <button 
                        onClick={() => setViewMode(viewMode === 'tasks' ? 'calendar' : 'tasks')}
                        className={`h-12 px-4 rounded-2xl font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-all shadow-lg active:scale-95 mr-2 ${viewMode === 'tasks' ? 'bg-white text-black' : 'bg-[#0a0a0a] border border-white/10 text-zinc-400 hover:text-white'}`}
                    >
                        <CheckCircle2 size={16} strokeWidth={3} />
                        <span className="hidden md:inline">Tasks</span>
                    </button>
                    <button 
                        onClick={() => { setSelectedDate(new Date()); setViewMode('entry'); }}
                        className="h-12 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20 active:scale-95 mr-2"
                    >
                        <Plus size={16} strokeWidth={3} />
                        <span className="hidden md:inline">Add Entry</span>
                    </button>
                    <button onClick={() => changeMonth(-1)} className="w-12 h-12 rounded-2xl bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/30 transition-all active:scale-95 group">
                        <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button onClick={() => changeMonth(1)} className="w-12 h-12 rounded-2xl bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/30 transition-all active:scale-95 group">
                        <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            </div>
        </div>

        {/* --- CALENDAR GRID or TASKS VIEW --- */}
        {viewMode === 'tasks' ? (
            <div className="flex-1 bg-[#020202] border border-white/5 rounded-3xl px-6 pt-0 pb-6 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] relative overflow-y-auto custom-scrollbar z-10">
                
                {/* Celebration Overlay */}
                <AnimatePresence>
                    {showCelebration && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-3xl"
                        >
                            <div className="text-center">
                                <motion.div 
                                    animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
                                    transition={{ duration: 0.5, repeat: 2 }}
                                    className="text-6xl mb-4"
                                >
                                    🎉
                                </motion.div>
                                <h2 className="text-3xl font-black text-emerald-400 tracking-tighter drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">All Tasks Completed!</h2>
                                <p className="text-emerald-500/80 font-bold uppercase tracking-widest text-sm mt-2">Discipline equals freedom.</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="max-w-3xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                            <CheckCircle2 className="text-emerald-500" size={32} />
                            Trading Tasks
                        </h2>
                        
                        {/* Progress Tracker */}
                        {tasks.length > 0 && (
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
                                    {tasks.filter(t => t.completed).length} / {tasks.length} Completed
                                </span>
                                <div className="w-48 h-2 bg-white/5 rounded-full overflow-hidden relative">
                                    <motion.div 
                                        className="absolute top-0 left-0 h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(tasks.filter(t => t.completed).length / tasks.length) * 100}%` }}
                                        transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                                    />
                                    {/* Shimmer effect for progress bar */}
                                    <motion.div
                                        className="absolute top-0 left-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                        animate={{ x: ['-100%', '200%'] }}
                                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <form onSubmit={handleAddTask} className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-5 mb-8 shadow-xl">
                        <div className="flex flex-col md:flex-row gap-3 mb-3">
                            <input 
                                type="text" 
                                value={newTaskText}
                                onChange={e => setNewTaskText(e.target.value)}
                                placeholder="New task (e.g., Demonstrate EURUSD, Review risk...)"
                                className="flex-1 bg-[#050505] border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-white/20 font-bold tracking-wide transition-all shadow-inner"
                            />
                            <input 
                                type="date" 
                                value={newTaskDate}
                                onChange={e => setNewTaskDate(e.target.value)}
                                className="bg-[#050505] border border-zinc-800 rounded-2xl px-5 py-4 text-zinc-400 outline-none focus:border-white/20 font-mono transition-all shadow-inner"
                            />
                        </div>
                        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
                            <div className="flex gap-3 w-full md:w-auto">
                                <div className="flex items-center bg-[#050505] border border-zinc-800 rounded-xl px-3 py-2 flex-1 md:flex-none">
                                    <Flag size={14} className="text-zinc-500 mr-2" />
                                    <select 
                                        value={newTaskPriority}
                                        onChange={e => setNewTaskPriority(e.target.value as any)}
                                        className="bg-transparent text-xs font-bold text-zinc-300 outline-none w-full"
                                    >
                                        <option value="Low">Low Priority</option>
                                        <option value="Medium">Medium Priority</option>
                                        <option value="High">High Priority</option>
                                    </select>
                                </div>
                                <div className="flex items-center bg-[#050505] border border-zinc-800 rounded-xl px-3 py-2 flex-1 md:flex-none">
                                    <Folder size={14} className="text-zinc-500 mr-2" />
                                    <select 
                                        value={newTaskCategory}
                                        onChange={e => setNewTaskCategory(e.target.value)}
                                        className="bg-transparent text-xs font-bold text-zinc-300 outline-none w-full"
                                    >
                                        <option value="General">General</option>
                                        <option value="Routine">Daily Routine</option>
                                        <option value="Review">Review</option>
                                        <option value="Psychology">Psychology</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="w-full md:w-auto px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-wider text-xs transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
                                Add Task
                            </button>
                        </div>
                    </form>
                    
                    <div className="space-y-3">
                        <AnimatePresence mode="popLayout">
                            {tasks.sort((a, b) => {
                                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                                return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                            }).map(task => (
                                <motion.div 
                                    layout
                                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                    animate={{ 
                                        opacity: 1, 
                                        y: 0, 
                                        scale: 1,
                                        boxShadow: task.priority === 'High' && !task.completed ? ['0px 0px 0px rgba(244,63,94,0)', '0px 0px 15px rgba(244,63,94,0.15)', '0px 0px 0px rgba(244,63,94,0)'] : 'none',
                                        borderColor: task.priority === 'High' && !task.completed ? ['rgba(255,255,255,0.1)', 'rgba(244,63,94,0.3)', 'rgba(255,255,255,0.1)'] : undefined
                                    }}
                                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                    whileHover={{ scale: 1.01, x: 4 }}
                                    whileTap={{ scale: 0.99 }}
                                    transition={{ 
                                        layout: { type: "spring", stiffness: 300, damping: 25 },
                                        boxShadow: { repeat: Infinity, duration: 2 },
                                        borderColor: { repeat: Infinity, duration: 2 }
                                    }}
                                    key={task.id} 
                                    className={`group flex items-center justify-between p-5 rounded-2xl border transition-colors ${task.completed ? 'bg-white/5 border-white/5' : 'bg-[#0a0a0a] border-white/10 hover:border-white/20'}`}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <motion.button 
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => toggleTask(task.id)} 
                                            className={`relative w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${task.completed ? 'bg-emerald-500 border-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'border-zinc-600 text-transparent hover:border-emerald-500'}`}
                                        >
                                            <AnimatePresence>
                                                {task.completed && (
                                                    <motion.div
                                                        initial={{ scale: 0, rotate: -45 }}
                                                        animate={{ scale: 1, rotate: 0 }}
                                                        exit={{ scale: 0, rotate: 45 }}
                                                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                                    >
                                                        <CheckCircle2 size={14} strokeWidth={3} />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.button>
                                        
                                        <div className="flex flex-col relative flex-1">
                                            <span className={`font-bold text-lg transition-colors duration-300 w-fit ${task.completed ? 'text-zinc-500' : 'text-white'}`}>
                                                {task.text}
                                                {/* Animated Strikethrough */}
                                                {task.completed && (
                                                    <motion.div 
                                                        initial={{ width: 0 }}
                                                        animate={{ width: '100%' }}
                                                        className="absolute top-1/2 left-0 h-[2px] bg-zinc-500 -translate-y-1/2 origin-left"
                                                    />
                                                )}
                                            </span>
                                            
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                                    task.priority === 'High' ? 'bg-rose-500/20 text-rose-400' : 
                                                    task.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 
                                                    'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                    {task.priority}
                                                </span>
                                                <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 bg-white/5 px-2 py-0.5 rounded">
                                                    {task.category}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 shrink-0">
                                        <span className={`text-xs font-mono font-bold px-3 py-1 rounded-lg ${new Date(task.dueDate).getTime() < new Date().setHours(0,0,0,0) && !task.completed ? 'bg-rose-500/20 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]' : 'bg-white/5 text-zinc-400'}`}>
                                            {task.dueDate}
                                        </span>
                                        <button onClick={() => deleteTask(task.id)} className="text-zinc-600 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 p-2 bg-white/5 rounded-lg">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        
                        {tasks.length === 0 && (
                            <motion.div 
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="text-center py-16 text-zinc-600 font-bold uppercase tracking-widest text-sm border border-dashed border-white/5 rounded-3xl"
                            >
                                No tasks yet. Stay disciplined.
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        ) : (
            <div className="flex-1 bg-[#020202] border border-white/5 rounded-3xl p-1 md:p-2 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col z-10 transition-all duration-700">
                
                {/* Weekday Headers */}
            <div className="grid grid-cols-7 mb-1 shrink-0 border-b border-white/5 pb-2 pt-2">
                {WEEKDAYS.map(day => (
                    <div key={day} className="text-center text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em]">
                        {day}
                    </div>
                ))}
            </div>

            {/* Grid Cells - Dynamic Rows to fill height */}
            <div 
                className="flex-1 grid grid-cols-7 gap-1 md:gap-1 min-h-0"
                style={{ gridTemplateRows: `repeat(${weeksCount}, 1fr)` }}
            >
                {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                
                {Array.from({ length: days }).map((_, i) => {
                    const day = i + 1;
                    const dayTrades = getDayTrades(day);
                    const pnl = getDayPnL(dayTrades);
                    const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonth.getMonth() && new Date().getFullYear() === currentMonth.getFullYear();
                    
                    // --- CELL STYLE LOGIC ---
                    let cellClass = "bg-black border-white/5 hover:border-white/20";
                    let content = null;
                    let glowStyle = {};

                    if (pnl !== null) {
                        const isProfit = pnl >= 0;
                        const shadowColor = isProfit ? '16, 185, 129' : '244, 63, 94';
                        
                        cellClass = `bg-black border transition-all duration-500 z-10`;
                        glowStyle = {
                            borderColor: isProfit ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)',
                            '--glow-color': `rgba(${shadowColor}, 0.5)`
                        };

                        content = (
                            <>
                                <span className={`text-xl md:text-3xl font-mono font-black tracking-tighter drop-shadow-md ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {isProfit ? '+' : ''}{Math.round(pnl)}
                                </span>
                                <span className={`text-[8px] font-bold uppercase mt-1 tracking-wider opacity-80 ${isProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {dayTrades.length} Trades
                                </span>
                                {day === 30 && <span className="absolute bottom-2 right-2 text-[8px] text-rose-500 font-bold">30</span>}
                            </>
                        );

                    } else if (isToday) {
                        cellClass = "bg-[#050505] border-indigo-500/40 ring-1 ring-indigo-500/20 z-10";
                        glowStyle = { '--glow-color': 'rgba(99, 102, 241, 0.5)' };
                        content = <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1 animate-pulse"><Sparkles size={12}/> Today</span>;
                    }

                    return (
                        <button
                            key={day}
                            onClick={() => handleDateClick(day)}
                            style={glowStyle}
                            className={`
                                relative w-full h-full rounded-2xl border flex flex-col items-center justify-center p-1
                                transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                                group hover:z-50 hover:scale-[1.25] md:hover:scale-[1.35]
                                hover:shadow-[0_0_60px_-10px_var(--glow-color,rgba(255,255,255,0.1))]
                                ${cellClass}
                            `}
                        >
                            {/* Date Number - Hidden if PnL is shown to reduce clutter, or styled differently */}
                            {!pnl && (
                                <span className={`absolute top-2 right-3 text-[12px] font-bold transition-colors ${isToday ? 'text-indigo-400' : 'text-zinc-700 group-hover:text-zinc-400'}`}>
                                    {day}
                                </span>
                            )}
                            
                            {/* Date shown differently if PnL exists (e.g. smaller in corner) */}
                            {pnl && (
                                <span className={`absolute top-2 right-3 text-[9px] font-bold opacity-50 ${pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {day}
                                </span>
                            )}
                            
                            {content ? content : (
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-50 group-hover:scale-100 group-hover:rotate-90 duration-500">
                                    <Plus size={14} className="text-zinc-400" />
                                </div>
                            )}
                        </button>
  );

                })}
            </div>
        </div>
        )}

        {/* SLIDE-OVER ENTRY FORM (Sheet) */}
        {viewMode === 'entry' && (
            <div className="absolute inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                <div 
                    className="w-full max-w-[600px] h-full bg-[#050505] border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-8 border-b border-white/5 flex items-center justify-between bg-[#020202] shrink-0">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <button onClick={() => setViewMode('calendar')} className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group"><ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/></button>
                                <h2 className="text-3xl font-bold text-white tracking-tight">
                                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' })}
                                </h2>
                            </div>
                            <p className="text-zinc-500 text-sm pl-12">Log execution details.</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                            <Clock size={20} className="text-zinc-400" />
                        </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto px-8 pt-0 pb-8 custom-scrollbar space-y-8 bg-[#000000]">
                        
                        {/* History List */}
                        {selectedDateTrades.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 px-1">Recorded Executions</h3>
                                {selectedDateTrades.map((trade) => (
                                    <div key={trade.id} onClick={() => { setSelectedTrade(trade); setViewMode('detail'); }} className="bg-[#050505] border border-white/5 rounded-2xl p-4 flex items-center justify-between group hover:border-white/10 hover:bg-[#0a0a0a] transition-colors animate-in slide-in-from-bottom-2 cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold ${trade.type === 'Long' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                                                {trade.type.substring(0,1)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-white text-lg">{trade.pair}</div>
                                                <div className="text-[10px] text-zinc-500 mb-1">{new Date(trade.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                                                {trade.tags && trade.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1">
                                                        {trade.tags.map(tag => (
                                                            <span key={tag} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[8px] font-bold text-zinc-400 uppercase tracking-wide">{tag}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className={`text-right font-mono font-bold text-lg ${trade.pnl && trade.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {trade.pnl && trade.pnl > 0 ? '+' : ''}{trade.pnl}
                                            </div>
                                            <button onClick={(e) => { e.stopPropagation(); onDeleteTrade(trade.id); }} className="p-2 text-zinc-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all bg-white/5 rounded-lg"><Trash2 size={14}/></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="h-px bg-white/5 w-full"></div>

                        {/* Input Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <h3 className="text-xl font-bold text-white animate-in slide-in-from-bottom-2 fade-in" style={{ animationDelay: '0ms' }}>New Entry</h3>
                            
                            {/* Animated Quick Select Bar */}
                            <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar animate-in slide-in-from-bottom-3 fade-in" style={{ animationDelay: '100ms' }}>
                                {QUICK_ASSETS.map((asset, i) => (
                                    <button 
                                        key={asset} 
                                        type="button" 
                                        onClick={() => setNewEntry({...newEntry, pair: asset})} 
                                        className={`
                                            px-4 py-2 rounded-2xl text-xs font-black transition-all border shrink-0 uppercase tracking-wide
                                            ${newEntry.pair === asset 
                                                ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.35)] scale-105 z-10' 
                                                : 'bg-black text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'
                                            }
                                        `}
                                    >
                                        {asset}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 fade-in" style={{ animationDelay: '200ms' }}>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Asset</label>
                                    <input type="text" value={newEntry.pair} onChange={e => setNewEntry({...newEntry, pair: e.target.value.toUpperCase()})} placeholder="EURUSD" className="w-full bg-[#050505] border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-white/20 font-bold tracking-widest transition-all text-lg shadow-inner focus:shadow-[0_0_20px_rgba(255,255,255,0.05)]" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Net PnL</label>
                                    <input type="number" step="any" value={newEntry.pnl || ''} onChange={e => setNewEntry({...newEntry, pnl: parseFloat(e.target.value)})} placeholder="0.00" className={`w-full bg-[#050505] border border-zinc-800 rounded-2xl px-5 py-4 font-mono font-bold text-xl outline-none focus:border-white/20 transition-all shadow-inner focus:shadow-[0_0_20px_rgba(255,255,255,0.05)] ${(newEntry.pnl || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`} />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 animate-in slide-in-from-bottom-5 fade-in" style={{ animationDelay: '300ms' }}>
                                <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Entry</label><input type="number" step="any" value={newEntry.entryPrice || ''} onChange={e => setNewEntry({...newEntry, entryPrice: parseFloat(e.target.value)})} className="w-full bg-[#050505] rounded-xl px-4 py-3 text-sm text-zinc-300 outline-none border border-zinc-800 focus:border-white/20 font-mono shadow-inner" placeholder="0.0000" /></div>
                                <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Exit</label><input type="number" step="any" value={newEntry.exitPrice || ''} onChange={e => setNewEntry({...newEntry, exitPrice: parseFloat(e.target.value)})} className="w-full bg-[#050505] rounded-xl px-4 py-3 text-sm text-zinc-300 outline-none border border-zinc-800 focus:border-white/20 font-mono shadow-inner" placeholder="0.0000" /></div>
                                <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Size</label><input type="number" step="any" value={newEntry.size || ''} onChange={e => setNewEntry({...newEntry, size: parseFloat(e.target.value)})} className="w-full bg-[#050505] rounded-xl px-4 py-3 text-sm text-zinc-300 outline-none border border-zinc-800 focus:border-white/20 font-mono shadow-inner" placeholder="1.0" /></div>
                            </div>

                            <div className="space-y-2 animate-in slide-in-from-bottom-6 fade-in" style={{ animationDelay: '400ms' }}>
                                <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Bias</label>
                                <div className="flex bg-black p-1 rounded-2xl border border-zinc-800">
                                    {['Long', 'Short'].map(t => (
                                        <button 
                                            key={t} 
                                            type="button" 
                                            onClick={() => setNewEntry({...newEntry, type: t as TradeType})} 
                                            className={`
                                                flex-1 py-4 rounded-xl text-xs font-black uppercase tracking-[0.15em] transition-all
                                                ${newEntry.type === t 
                                                    ? (t === 'Long' 
                                                        ? 'bg-[#10B981] text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-[1.02]' 
                                                        : 'bg-[#EF4444] text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] scale-[1.02]') 
                                                    : 'text-zinc-600 hover:text-zinc-400'
                                                }
                                            `}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* TRADE CONTEXT / CONFIRMATION TAGS */}
                            <div className="space-y-2 animate-in slide-in-from-bottom-6 fade-in" style={{ animationDelay: '450ms' }}>
                                <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1 tracking-wider">Trade Context</label>
                                <div className="flex flex-wrap gap-2">
                                    {CONTEXT_TAGS.map(tag => {
                                         const isActive = (newEntry.tags || []).includes(tag);
                                         return (
                                             <button
                                                key={tag}
                                                type="button"
                                                onClick={() => toggleTag(tag)}
                                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${
                                                    isActive 
                                                    ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]' 
                                                    : 'bg-black text-zinc-600 border-zinc-800 hover:border-zinc-600 hover:text-zinc-400'
                                                }`}
                                             >
                                                {tag}
                                             </button>
                                         )
                                    })}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-7 fade-in" style={{ animationDelay: '500ms' }}>
                                <textarea rows={3} value={newEntry.entryReason || ''} onChange={e => setNewEntry({...newEntry, entryReason: e.target.value})} placeholder="Why enter?" className="bg-[#050505] border border-zinc-800 rounded-2xl p-4 text-xs text-zinc-300 outline-none resize-none focus:border-white/20 leading-relaxed shadow-inner" />
                                <textarea rows={3} value={newEntry.exitReason || ''} onChange={e => setNewEntry({...newEntry, exitReason: e.target.value})} placeholder="Outcome lesson..." className="bg-[#050505] border border-zinc-800 rounded-2xl p-4 text-xs text-zinc-300 outline-none resize-none focus:border-white/20 leading-relaxed shadow-inner" />
                            </div>

                            {/* DUAL EVIDENCE BOXES: BEFORE & AFTER */}
                            <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-7 fade-in" style={{ animationDelay: '550ms' }}>
                                {/* Before Box - Styled with Rose/Pink Glow */}
                                <div 
                                    onClick={() => beforeInputRef.current?.click()}
                                    className="group relative border border-dashed border-zinc-800 bg-[#050505] rounded-3xl h-40 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:border-pink-500/50 hover:shadow-[0_0_30px_rgba(236,72,153,0.15)] hover:scale-[1.02]"
                                >
                                    <input ref={beforeInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'before')} />
                                    
                                    {beforeImage ? (
                                        <>
                                            <img src={beforeImage} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-all blur-sm group-hover:blur-none duration-500" />
                                            <div className="relative z-10 p-2 bg-black/60 backdrop-blur-md rounded-full border border-pink-500/30 text-pink-400">
                                                <CheckCircle2 size={24} />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="relative z-10 flex flex-col items-center gap-3">
                                                <div className="p-3 rounded-full bg-pink-500/10 text-pink-500 border border-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.15)] group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_25px_rgba(236,72,153,0.4)] group-hover:bg-pink-500 group-hover:text-white group-hover:border-pink-400">
                                                    <Camera size={20} strokeWidth={2.5} />
                                                </div>
                                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-pink-400 transition-colors">Before Structure</span>
                                            </div>
                                            {/* Subtle colored background gradient */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-pink-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        </>
                                    )}
                                </div>

                                {/* After Box - Styled with Emerald/Green Glow */}
                                <div 
                                    onClick={() => afterInputRef.current?.click()}
                                    className="group relative border border-dashed border-zinc-800 bg-[#050505] rounded-3xl h-40 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] hover:scale-[1.02]"
                                >
                                    <input ref={afterInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'after')} />

                                    {afterImage ? (
                                        <>
                                            <img src={afterImage} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-all blur-sm group-hover:blur-none duration-500" />
                                            <div className="relative z-10 p-2 bg-black/60 backdrop-blur-md rounded-full border border-emerald-500/30 text-emerald-400">
                                                <CheckCircle2 size={24} />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="relative z-10 flex flex-col items-center gap-3">
                                                <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)] group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] group-hover:bg-emerald-500 group-hover:text-white group-hover:border-emerald-400">
                                                    <CheckCircle2 size={20} strokeWidth={2.5} />
                                                </div>
                                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-emerald-400 transition-colors">After Result</span>
                                            </div>
                                            {/* Subtle colored background gradient */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        </>
                                    )}
                                </div>
                            </div>

                            <button type="submit" disabled={isSubmitting} className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all shadow-xl active:scale-95 group relative overflow-hidden animate-in slide-in-from-bottom-8 fade-in ${showSuccess ? 'bg-emerald-500 text-black' : 'bg-white text-black hover:bg-zinc-200'}`} style={{ animationDelay: '600ms' }}>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1s_infinite]"></div>
                                {showSuccess ? <div className="flex items-center justify-center gap-2"><CheckCircle2 size={18}/> Logged</div> : isSubmitting ? 'Processing...' : 'Commit Entry'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        )}
        {/* DETAIL VIEW (Sheet) */}
        {viewMode === 'detail' && selectedTrade && (
            <div className="absolute inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                <div 
                    className="w-full max-w-[600px] h-full bg-[#050505] border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-8 border-b border-white/5 flex items-center justify-between bg-[#020202] shrink-0">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <button onClick={() => setViewMode('entry')} className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group"><ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/></button>
                                <h2 className="text-3xl font-bold text-white tracking-tight">
                                    Execution Detail
                                </h2>
                            </div>
                            <p className="text-zinc-500 text-sm pl-12">Forensic review of trade #{selectedTrade.id.substring(0,6)}</p>
                        </div>
                        <div className={`p-3 rounded-xl border border-white/5 ${selectedTrade.pnl && selectedTrade.pnl > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                            {selectedTrade.pnl && selectedTrade.pnl > 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-8 pt-0 pb-8 custom-scrollbar space-y-8 bg-[#000000]">
                        
                        {/* Top Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Asset Pair</div>
                                <div className="text-2xl font-black text-white flex items-center gap-2">
                                    {selectedTrade.pair}
                                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${selectedTrade.type === 'Long' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>{selectedTrade.type}</span>
                                </div>
                            </div>
                            <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                                <div>
                                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Net PnL</div>
                                    <div className={`text-2xl font-mono font-black ${selectedTrade.pnl && selectedTrade.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        {selectedTrade.pnl && selectedTrade.pnl > 0 ? '+' : ''}{selectedTrade.pnl}
                                    </div>
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <button 
                                        onClick={() => generateAiReview(selectedTrade)}
                                        disabled={isReviewing}
                                        className="flex-1 py-2 bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/30 rounded-lg text-rose-400 hover:text-rose-300 transition-all text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        <Zap size={12} fill="currentColor" /> {isReviewing ? 'Analyzing...' : 'AI Post-Mortem'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* AI REVIEW DISPLAY */}
                        {aiReview && (
                            <div className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-5 animate-in fade-in slide-in-from-top-4">
                                <div className="flex items-center gap-2 text-rose-500 mb-2">
                                    <Zap size={16} />
                                    <span className="text-xs font-black uppercase tracking-widest">Max's Critique</span>
                                </div>
                                <p className="text-sm text-rose-200/80 leading-relaxed italic">
                                    "{aiReview}"
                                </p>
                            </div>
                        )}

                        {/* Price Levels */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Entry</div>
                                <div className="font-mono text-zinc-300">{selectedTrade.entryPrice}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Exit</div>
                                <div className="font-mono text-zinc-300">{selectedTrade.exitPrice}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Size</div>
                                <div className="font-mono text-zinc-300">{selectedTrade.size}</div>
                            </div>
                        </div>

                        {/* Tags */}
                        {selectedTrade.tags && selectedTrade.tags.length > 0 && (
                            <div className="space-y-2">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Context Tags</div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedTrade.tags.map(tag => (
                                        <span key={tag} className="px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-bold text-zinc-400 uppercase tracking-wide">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Narrative / Reasons */}
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-indigo-400 mb-1">
                                    <Zap size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Entry Thesis</span>
                                </div>
                                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 text-sm text-zinc-300 leading-relaxed">
                                    {selectedTrade.entryReason || "No entry thesis recorded."}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-rose-400 mb-1">
                                    <BookOpen size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Exit Review</span>
                                </div>
                                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 text-sm text-zinc-300 leading-relaxed">
                                    {selectedTrade.exitReason || "No exit review recorded."}
                                </div>
                            </div>
                        </div>

                        {/* Images */}
                        {selectedTrade.images && selectedTrade.images.length > 0 && (
                            <div className="space-y-4">
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Visual Evidence</div>
                                <div className="grid grid-cols-1 gap-4">
                                    {selectedTrade.images.map((img, i) => (
                                        <div key={i} className="rounded-2xl overflow-hidden border border-white/10 bg-black">
                                            <img src={img} className="w-full h-auto object-contain" />
                                            <div className="p-2 bg-white/5 text-[10px] font-mono text-zinc-500 text-center uppercase">Evidence #{i+1}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Timestamp Footer */}
                        <div className="pt-8 border-t border-white/5 text-center">
                            <div className="text-[10px] font-mono text-zinc-600 uppercase">
                                Logged: {new Date(selectedTrade.timestamp).toLocaleString()}
                            </div>
                            <div className="text-[10px] font-mono text-zinc-700 uppercase mt-1">
                                ID: {selectedTrade.id}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        )}
    </div>
    );
});
