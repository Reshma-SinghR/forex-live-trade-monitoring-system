
import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { safeStorage, safeSession } from './services/storage';

import { motion, AnimatePresence } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';

// Helper to gracefully retry failed chunk loads (very common when server redeploys or restarts)
function lazyWithRetry<T extends React.ComponentType<any>>(
  componentImport: () => Promise<any>,
  namedExport?: string
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      const module = await componentImport();
      if (namedExport) {
        return { default: module[namedExport] };
      }
      return module;
    } catch (error) {
      console.error("Dynamic import failed, reloading page to fetch latest assets:", error);
      
      const hasReloaded = safeSession.getItem('lazy-retry-reload');
      if (!hasReloaded) {
        try { window.sessionStorage.setItem('lazy-retry-reload', 'true'); } catch(e) {}
        if (safeSession.getItem('lazy-retry-reload') || typeof window === 'undefined') {
          // If we could successfully set it, or we are SSR, reload
          window.location.reload();
          return new Promise(() => {}); // Wait forever while reloading
        } else {
          // sessionStorage is blocked, DO NOT RELOAD to avoid infinite loop
          console.error("Session storage blocked, cannot retry reload safely");
        }
      }
      throw error;
    }
  });
}

const HighConfluenceView = lazyWithRetry(() => import('./components/HighConfluenceView'), 'HighConfluenceView');
const ACMView = lazyWithRetry(() => import('./components/ACMView'), 'ACMView');
const LiveMarketView = lazyWithRetry(() => import('./components/LiveMarketView'), 'LiveMarketView');
const JournalView = lazyWithRetry(() => import('./components/JournalView'), 'JournalView');
const DashboardView = lazyWithRetry(() => import('./components/DashboardView'), 'DashboardView');
const LibraryView = lazyWithRetry(() => import('./components/LibraryView'), 'LibraryView');
const AdamView = lazyWithRetry(() => import('./components/AdamView'), 'AdamView');
const SignalGeneratorView = lazyWithRetry(() => import('./components/SignalGeneratorView'));
const PropFirmView = lazyWithRetry(() => import('./components/PropFirmView'));
const NewsView = lazyWithRetry(() => import('./components/NewsView'), 'NewsView');
import { SettingsModal } from './components/SettingsModal';
import { Trade, View, ConfluenceItem, AppSettings } from './types';
import { loadTrades, saveTrades } from './services/storage';
import { Maximize2, Minimize2, Smartphone, Zap, ZapOff, Cloud, Check, Loader2, AlertTriangle, ShieldCheck, HardDrive, Flame, Bot, RefreshCw } from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { PALETTES, BACKGROUNDS } from './src/data/themeData';
import { triggerHaptic } from './src/haptics';

const DEFAULT_FAVORITES = [
    { s: 'GBP', p: 'USD', c: 'rose' },
    { s: 'EUR', p: 'USD', c: 'blue' },
    { s: 'USD', p: 'JPY', c: 'cyan' },
    { s: 'XAU', p: 'USD', c: 'amber' },
    { s: 'USD', p: 'CAD', c: 'rose' }, 
    { s: 'AUD', p: 'USD', c: 'orange' },
    { s: 'BTC', p: 'USD', c: 'orange' },
    { s: 'ETH', p: 'USD', c: 'rose' },
];


const FluidMeshBackground = React.memo(({ sentiment, isLiteMode }: { sentiment: 'bullish' | 'bearish' | 'neutral', isLiteMode: boolean }) => {
    if (isLiteMode) return null;
    
    // Instead of a heavy canvas animation that lags on maximize, use a simple static CSS gradient
    const gradientClass = sentiment === 'bullish' 
        ? 'from-emerald-900/10 via-emerald-900/5 to-transparent' 
        : 'from-red-900/10 via-red-900/5 to-transparent';
        
    return (
        <div className={`absolute inset-0 pointer-events-none z-0 bg-gradient-to-br ${gradientClass} transition-colors duration-1000`} />
    );
});



class AppErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: string}> {
  constructor(props: any) { super(props); this.state = { hasError: false, error: '' }; }
  static getDerivedStateFromError(error: any) { return { hasError: true, error: error.message || 'Unknown Error' }; }
  componentDidCatch(error: any, errorInfo: any) { console.error("App Error Boundary Caught:", error, errorInfo); }
  
  handleClearState = () => {
    safeStorage.clear();
    safeSession.clear();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white text-black p-8">
          <div className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Application Error</h1>
            <p className="text-zinc-400 mb-6 text-sm">
              The application encountered a fatal error and cannot continue. This might be caused by corrupted local data or an unexpected state.
            </p>
            
            <div className="bg-[#09090b]/50 border border-white/5 rounded-xl p-4 w-full mb-8 overflow-auto text-left">
              <p className="font-mono text-xs text-red-400 break-words">{this.state.error}</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button 
                onClick={() => window.location.reload()} 
                className="flex-1 px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl transition-colors font-medium flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reload App
              </button>
              <button 
                onClick={this.handleClearState} 
                className="flex-1 px-4 py-3 bg-zinc-900 border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/10 rounded-xl transition-colors font-medium text-zinc-300 flex items-center justify-center gap-2"
              >
                <HardDrive className="w-4 h-4" />
                Clear State & Reset
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  return (
    <AppErrorBoundary>
      <Toaster position="top-right" theme="dark" />
      <AppInstance />
    </AppErrorBoundary>
  )
}

const AppInstance: React.FC = () => {
  // SET DEFAULT VIEW TO PROPFIRM
  const [currentView, setCurrentView] = useState<View>('PropFirm');

  useEffect(() => {
    // Clear the retry marker once the app has successfully mounted
    safeSession.removeItem('lazy-retry-reload');
  }, []);

  const [isVoiceActive, setIsVoiceActive] = useState(false); // v-command State
  const [trades, setTrades] = useState<Trade[]>(() => loadTrades() || []);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isLiteMode, setIsLiteMode] = useState(false);
  
  // MAX AI STATE - REMOVED
  
  // XP & LEVEL SYSTEM
  const [xp, setXp] = useState(() => Number(safeStorage.getItem('jus_trader_xp')) || 0);
  const [level, setLevel] = useState(() => Number(safeStorage.getItem('jus_trader_level')) || 1);

  useEffect(() => {
    safeStorage.setItem('jus_trader_xp', xp.toString());
    const newLevel = Math.floor(xp / 1000) + 1;
    if (newLevel > level) {
        setLevel(newLevel);
        safeStorage.setItem('jus_trader_level', newLevel.toString());
        // Could trigger a level up animation here
    }
  }, [xp, level]);

  const addXp = (amount: number) => setXp(prev => prev + amount);

  // Favorites State (Lifted for Sync)
  const [favorites, setFavorites] = useState<any[]>(() => {
      try {
          const saved = safeStorage.getItem('jus_fav_assets');
          if (saved) {
             const parsed = JSON.parse(saved);
             // Migrate legacy string favorites to object
             const migrated = parsed.map(t => {
                 if (typeof t === 'string') {
                     let s = t, p = '';
                     if (t.includes('_')) [s, p] = t.split('_');
                     else if (t.length === 6) { s = t.slice(0,3); p = t.slice(3); }
                     return { s, p, c: colors[Math.floor(Math.random() * colors.length)] };
                 }
                 return t;
             });
             return migrated;
          }
          return DEFAULT_FAVORITES;
      } catch {
          return DEFAULT_FAVORITES;
      }
  });


  // --- SETTINGS STATE ---
  const [settings, setSettings] = useState<AppSettings>(() => {
      try {
          const saved = safeStorage.getItem('jus_app_settings');
          const parsed = saved ? JSON.parse(saved) : {};
          
          if (parsed.borderRadius === 0.5) {
              parsed.borderRadius = 1.0;
          }

          return {
              themeMode: 'Obsidian', 
              primaryColor: 'Red', 
              successColor: 'Emerald', 
              dangerColor: 'Rose', 
              borderRadius: 2.0, 
              glassDensity: 0.03, 
              showAmbientMesh: true,
              hapticFeedback: true,
              ...parsed
          };
      } catch {
          return { 
              themeMode: 'Obsidian', 
              primaryColor: 'Red', 
              successColor: 'Emerald', 
              dangerColor: 'Rose', 
              borderRadius: 2.0, 
              glassDensity: 0.03, 
              showAmbientMesh: true,
              hapticFeedback: true
          };
      }
  });


  useEffect(() => {
    // Save to local storage immediately
    saveTrades(trades);
    safeStorage.setItem('jus_fav_assets', JSON.stringify(favorites));

  }, [trades, favorites]);
  
  useEffect(() => { safeStorage.setItem('jus_app_settings', JSON.stringify(settings)); }, [settings]);

  useEffect(() => {
      const handleFullScreenChange = () => setIsFullScreen(!!document.fullscreenElement);
      document.addEventListener('fullscreenchange', handleFullScreenChange);
      return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch((e) => {
            console.error(`Error attempting to enable full-screen mode: ${e.message} (${e.name})`);
        });
      } else if ((document.documentElement as any).webkitRequestFullscreen) {
        (document.documentElement as any).webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
    }
  };
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [modalPrefill, setModalPrefill] = useState<Partial<Trade> | null>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [liveMarketTicker, setLiveMarketTicker] = useState<string | undefined>(undefined);

    const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const colors = ['amber', 'blue', 'rose', 'orange', 'cyan', 'emerald', 'indigo'];
  const handleAddFavorite = (ticker) => {
      setFavorites(prev => {
          const exists = prev.find(t => (typeof t === 'string' ? t : t.s + (t.p || '')) === ticker);
          if (!exists) {
              toast.success(`${ticker} added to favorites!`);
              let s = ticker, p = '';
              if (ticker.includes('_')) {
                  [s, p] = ticker.split('_');
              } else if (ticker.length === 6) { 
                  s = ticker.slice(0,3); 
                  p = ticker.slice(3); 
              } else if (ticker.length > 3) { 
                  s = ticker.slice(0, ticker.length - 3); 
                  p = ticker.slice(-3); 
              }
              return [...prev, { s, p, c: colors[prev.length % colors.length] }];
          }
          return prev;
      });
  };

  const handleRemoveFavorite = (ticker) => {
      setFavorites(prev => {
          toast.info(`${ticker} removed from favorites`);
          return prev.filter(t => (typeof t === 'string' ? t : t.s + (t.p || '')) !== ticker);
      });
  };

  const handleAddTrade = (trade) => {
      const newTrade = {
          ...trade,
          id: Date.now().toString(),
          timestamp: Date.now()
      };
      setTrades(prev => [newTrade, ...prev]);
      toast.success("Trade saved successfully!");
  };

  const handleDeleteTrade = (id) => {
      setTrades(prev => prev.filter(t => t.id !== id));
      toast.error("Trade deleted");
  };

  const handleSaveSetup = (trade) => {
      handleAddTrade(trade);
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderView = () => {
      switch (currentView) {
          case 'Dashboard': return <DashboardView trades={trades} onNavigate={setCurrentView} xp={xp} level={level} isLiteMode={isLiteMode} onAddXp={addXp} />;
          case 'Library': return <LibraryView onCompleteLesson={() => addXp(150)} isLiteMode={isLiteMode} />;
          case 'News': return <NewsView isLiteMode={isLiteMode} />;
          case 'Adam': return <AdamView />;
          case 'SignalGenerator': return <SignalGeneratorView />;
          case 'PropFirm': return <PropFirmView />;
          case 'HighConfluence': return <HighConfluenceView onSaveTrade={handleSaveSetup} onNavigate={setCurrentView} isLiteMode={isLiteMode} onTriggerMax={toggleFullScreen} />;
          case 'ACM': return <ACMView onNavigate={setCurrentView} isLiteMode={isLiteMode} />;
          case 'LiveMarket': 
            return <LiveMarketView 
                onAddTrade={handleSaveSetup} 
                initialQuery={liveMarketTicker} 
                trades={trades}
                favorites={favorites}
                onAddFavorite={handleAddFavorite}
                onRemoveFavorite={handleRemoveFavorite}
                isLiteMode={isLiteMode}
                onTriggerMax={toggleFullScreen}
            />;
          case 'Journal': return <JournalView trades={trades} onAddTrade={handleAddTrade} onDeleteTrade={handleDeleteTrade} isLiteMode={isLiteMode} />; 
          default: return <DashboardView trades={trades} onNavigate={setCurrentView} />;
      }
  };

  return (
    <>
      {isSettingsOpen && (
        <SettingsModal 
          settings={settings} 
          setSettings={setSettings} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}

        <div className={`absolute inset-0 flex w-full h-full font-sans overflow-hidden bg-[#09090b]  ${isLiteMode ? 'lite-mode' : ''}`}>
          
          
          {!isMobile && (
              <Sidebar 
                currentView={currentView} 
                onViewChange={setCurrentView} 
                onTriggerMax={toggleFullScreen}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
          )}
          
          <div className="flex-1 h-full relative z-10 overflow-hidden flex flex-col">
              {/* MAIN CONTENT AREA */}
              <main className={`flex-1 h-full overflow-hidden relative transition-[padding] duration-300 ease-out flex flex-col ${isMobile ? 'pb-32' : ''}`}>
                 {/* Animation Wrapper Keyed by View */}
                 <div className="flex-1 h-full opacity-100">
                        {/* Inner Container to fix full screen stretch */}
                        <div className="h-full w-full flex flex-col transform-gpu will-change-transform">
                            <Suspense fallback={<div className="flex-1 flex items-center justify-center h-full"><Loader2 className="animate-spin text-zinc-400 w-12 h-12 mb-4" /><p>Loading Application...</p></div>}>
                                {renderView()}
                            </Suspense>
                        </div>
                    </div>
              </main>
              
              {isMobile && (
                  <BottomNav 
                    currentView={currentView} 
                    onViewChange={setCurrentView} 
                    onTriggerMax={toggleFullScreen}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                  />
              )}
              
          </div>
    </div>
    </>
  );
};

export default App;
