
import React, { useState } from 'react';
import { Activity, Menu, X, Zap, ShieldCheck, BarChart2, Settings, Bookmark, Maximize2, Scan, LayoutDashboard, Server, BookOpen, Terminal, Gamepad2, Spline, BarChart4, Briefcase, Layers, Library, BrainCircuit, Building2, Globe } from 'lucide-react';
import { View } from '../types';
import { triggerHaptic } from '../src/haptics';


interface BottomNavProps {
  currentView: View;
  onViewChange: (view: View) => void;
  onTriggerMax?: () => void;
  onOpenSettings?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onViewChange, onTriggerMax, onOpenSettings }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Primary tabs - The Core Loop
  const primaryTabs = [
    { id: 'Dashboard', icon: LayoutDashboard, label: 'Home' },
    { id: 'ACM', icon: BrainCircuit, label: 'ACM' },
    { id: 'HighConfluence', icon: Zap, label: 'Confluence' },
    { id: 'LiveMarket', icon: Activity, label: 'Market' },
  ];

  // Full App Grid for the Drawer (Sorted by importance)
  const appGrid = [
    { id: 'PropFirm', icon: Building2, label: 'Prop Firm', color: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20' },
    { id: 'Journal', icon: BookOpen, label: 'Journal', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
    { id: 'Library', icon: Library, label: 'Library', color: 'text-purple-400 bg-purple-400/10 border-purple-400/20' },
    { id: 'News', icon: Globe, label: 'News', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
    { id: 'SignalGenerator', icon: Terminal, label: 'Signal Generator', color: 'text-rose-400 bg-rose-400/10 border-rose-400/20' },
    { id: 'Adam', icon: Layers, label: 'Adam', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  ];

  const handleNav = (view: View) => {
    onViewChange(view);
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Drawer Overlay */}
      <div 
        className={`fixed inset-0 bg-black/90 z-[60] transition-opacity duration-300 backdrop-blur-md ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMenuOpen(false)}
      />

      {/* Drawer Content - Full App Grid */}
      <div className={`fixed bottom-0 left-0 right-0 z-[70] bg-[#121214] border-t border-white/10 rounded-t-[3.5rem] p-8 pb-28 transition-transform duration-300 ease-out ${isMenuOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6"></div>
          
          <div className="flex items-center justify-between mb-4 px-1">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Applications</span>
          </div>

          <div className="grid grid-cols-4 gap-6">
              {appGrid.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => { triggerHaptic(); handleNav(app.id as View); }}
                    className="flex flex-col items-center gap-2 group"
                  >
                      <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center border transition-transform group-active:scale-95 ${app.color}`}>
                          <app.icon size={28} strokeWidth={1.5} />
                      </div>
                      <span className="text-[10px] font-medium text-zinc-400 text-center leading-tight">{app.label}</span>
                  </button>
              ))}
           <button onClick={() => { triggerHaptic(); setIsMenuOpen(false); if(onOpenSettings) onOpenSettings(); }} className="flex flex-col items-center gap-2 group">
                      <div className="w-16 h-16 rounded-[2rem] flex items-center justify-center border transition-transform group-active:scale-95 text-zinc-400 group-hover:text-white border-white/5 bg-white/5">
                          <Settings size={28} strokeWidth={1.5} />
                      </div>
                      <span className="text-[10px] font-medium text-zinc-400 text-center leading-tight">Settings</span>
                  </button>
          </div>
      </div>

      {/* Main Bottom Bar */}
      <div className="fixed bottom-8 left-6 right-6 h-22 bg-[#121214]/90 backdrop-blur-3xl border border-white/10 rounded-full shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] z-[50] flex items-center justify-between px-3 lg:hidden">
          {primaryTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentView === tab.id;
              return (
                  <button
                    key={tab.id}
                    onClick={() => { triggerHaptic(); onViewChange(tab.id as View); }}
                    className="flex-1 flex flex-col items-center justify-center gap-1 h-full relative group"
                  >
                      {isActive && <div className="absolute top-0 w-8 h-1 bg-indigo-500 rounded-b-full shadow-[0_0_10px_#6366f1]"></div>}
                      <div className={`p-2 rounded-2xl transition-all duration-300 ${isActive ? 'text-indigo-400 translate-y-1' : 'text-zinc-500 group-hover:text-white'}`}>
                          <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                      </div>
                      <span className={`text-[9px] font-bold transition-all ${isActive ? 'text-white translate-y-0.5' : 'text-zinc-600 scale-90'}`}>{tab.label}</span>
                  </button>
              )
          })}
          
          <button
            onClick={() => { triggerHaptic(); setIsMenuOpen(!isMenuOpen); }}
            className="flex-1 flex flex-col items-center justify-center gap-1 h-full"
          >
              <div className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${isMenuOpen ? 'bg-white text-black rotate-90' : 'bg-white/5 text-zinc-400'}`}>
                  {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </div>
          </button>
      </div>
    </>
  );
};
