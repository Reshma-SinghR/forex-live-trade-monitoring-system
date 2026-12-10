
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart2, Activity, Settings, Zap, ShieldCheck, Radar, Scan, LayoutDashboard, BrainCircuit, Server, Globe, Bookmark, Battery, BatteryMedium, BatteryWarning, BookOpen, Gamepad2, Lock, Briefcase, Spline, Layers, Library, Terminal, Building2, Maximize2 } from 'lucide-react';
import { View } from '../types';
import { triggerHaptic } from '../src/haptics';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  onTriggerMax?: () => void;
  onOpenSettings?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, onTriggerMax, onOpenSettings }) => {
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const sidebarRef = React.useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 200);
  };

  // Close the sidebar when clicking/touching outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setIsHovered(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // REORDERED NAV ITEMS: IMPORTANCE BASED (Most to Least)
  const navItems: { id: View; label: string; icon: React.ElementType; color: string }[] = [
    { id: 'Dashboard', label: 'Command Center', icon: LayoutDashboard, color: 'group-hover:text-indigo-500 text-indigo-500' },
    { id: 'ACM', label: 'ACM', icon: BrainCircuit, color: 'group-hover:text-cyan-500 text-cyan-500' },
    { id: 'HighConfluence', label: 'High Confluence', icon: Zap, color: 'group-hover:text-yellow-400 text-yellow-400' },
    { id: 'LiveMarket', label: 'Market Feed', icon: Activity, color: 'group-hover:text-blue-500 text-blue-500' },
    { id: 'PropFirm', label: 'Prop Firm', icon: Building2, color: 'group-hover:text-indigo-400 text-indigo-400' },
    { id: 'Journal', label: 'Trade Journal', icon: BookOpen, color: 'group-hover:text-amber-500 text-amber-500' },
    { id: 'Library', label: 'Library', icon: Library, color: 'group-hover:text-purple-400 text-purple-400' },
    { id: 'News', label: 'News & Resources', icon: Globe, color: 'group-hover:text-blue-400 text-blue-400' },
    { id: 'SignalGenerator', label: 'Signal Generator', icon: Terminal, color: 'group-hover:text-purple-500 text-purple-500' },
    { id: 'Adam', label: 'Adam Core', icon: Layers, color: 'group-hover:text-emerald-500 text-emerald-500' },
  ];

  return (
    <>
      {/* Permanent visual spacer in layout so the main view doesn't get overlapped when collapsed */}
      <div className="w-[88px] h-full shrink-0 pointer-events-none hidden lg:block" />

      {/* Actual Sidebar that floats fixed over the spacer and expands smoothly */}
      <motion.div 
        ref={sidebarRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleMouseEnter}
        className="fixed left-0 top-0 bottom-0 z-50 h-full pointer-events-auto hidden lg:flex flex-col"
        initial={{ width: 88 }}
        animate={{ width: isHovered ? 260 : 88 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        <aside className="flex flex-col bg-[#0a0a0c]/90 backdrop-blur-3xl border-r border-white/5 shadow-[20px_0_50px_rgba(0,0,0,0.5)] overflow-hidden font-sans h-full py-6 w-full relative">
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-red-900/10 via-transparent to-transparent pointer-events-none"></div>

          {/* BRANDING SECTION: LUCA */}
          <div 
            className="flex items-center h-16 px-5 relative z-10 mb-4 shrink-0 overflow-hidden cursor-pointer" 
            onClick={(e) => { 
              e.stopPropagation();
              triggerHaptic(); 
              if (!isHovered) {
                setIsHovered(true);
              } else {
                onViewChange('Dashboard'); 
                setIsHovered(false);
              }
            }}
          >
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center bg-[#050505] rounded-full border border-white/10 shadow-[0_0_25px_rgba(220,38,38,0.1)] group-hover:shadow-[0_0_50px_rgba(220,38,38,0.5)] transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-transparent rounded-full"></div>
              <BrainCircuit size={22} className="text-white group-hover:text-red-500 transition-colors duration-500 animate-[pulse_3s_infinite]" strokeWidth={1.5} />
            </div>
            
            <AnimatePresence>
                {isHovered && (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="ml-4 flex flex-col justify-center whitespace-nowrap"
                    >
                        <h1 className="text-2xl font-black tracking-[0.2em] text-white uppercase leading-none drop-shadow-[0_0_10px_rgba(220,38,38,0.5)]">
                          LUCA
                        </h1>
                        <span className="text-[9px] font-bold text-red-400 uppercase tracking-widest mt-1">
                            Neural Core
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
          </div>

          <nav className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-3 space-y-2 py-2 relative z-10">
            {navItems.map((item, index) => {
              const isActive = currentView === item.id;
              
              return (
                  <button
                    key={item.id}
                    onClick={(e) => { 
                      e.stopPropagation();
                      triggerHaptic(); 
                      if (!isHovered) {
                        setIsHovered(true);
                      } else {
                        onViewChange(item.id); 
                        setIsHovered(false);
                      }
                    }}
                    className={`w-full flex items-center h-12 rounded-full transition-all duration-300 group relative overflow-hidden shrink-0 ${
                      isActive
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                     {/* Active Indicator Background */}
                     {isActive && (
                        <motion.div
                           layoutId="active-nav-bg"
                           className="absolute inset-0 bg-white/10 border border-white/20 rounded-full"
                           transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        />
                     )}
                     
                     {/* Icon container */}
                    <motion.div 
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-12 h-12 shrink-0 flex items-center justify-center relative z-10 transition-transform duration-300"
                    >
                      <item.icon
                        size={20}
                        strokeWidth={isActive ? 2.5 : 2}
                        className={`transition-all duration-300 ${isActive ? item.color.split(' ')[1] : 'text-zinc-500 group-hover:text-zinc-300'}`}
                      />
                    </motion.div>
                    
                    {/* Label */}
                    <AnimatePresence>
                        {isHovered && (
                            <motion.span 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                                className="font-bold text-sm tracking-wide whitespace-nowrap relative z-10 pr-4 group-hover:translate-x-1 transition-transform duration-300"
                            >
                                {item.label}
                            </motion.span>
                        )}
                    </AnimatePresence>
                  </button>
              );
            })}
          </nav>
          
          <div className="px-3 shrink-0 mt-4 mb-2 space-y-2">
            <button 
              onClick={(e) => { 
                e.stopPropagation();
                triggerHaptic(); 
                if (!isHovered) {
                  setIsHovered(true);
                } else {
                  if (onOpenSettings) onOpenSettings(); 
                  setIsHovered(false);
                }
              }} 
              className="w-full flex items-center h-12 rounded-full text-zinc-400 hover:text-zinc-200 hover:bg-white/5 border border-transparent transition-all duration-300 group relative overflow-hidden"
            >
              <motion.div 
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="w-12 h-12 shrink-0 flex items-center justify-center transition-all duration-300"
              >
                <Settings size={20} strokeWidth={2} className="text-zinc-500 group-hover:text-zinc-300 transition-colors group-hover:rotate-90 duration-500" />
              </motion.div>
              <AnimatePresence>
                  {isHovered && (
                      <motion.span 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="font-bold text-sm tracking-wide whitespace-nowrap group-hover:translate-x-1 transition-transform duration-300"
                      >
                          Settings
                      </motion.span>
                  )}
              </AnimatePresence>
            </button>
          </div>
        </aside>
      </motion.div>
    </>
  );
};

