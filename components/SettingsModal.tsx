import React from 'react';
import { X, Settings as SettingsIcon } from 'lucide-react';
import { AppSettings } from '../types';
import { installPWA } from '../src/pwa';
import { Download } from 'lucide-react';
import { triggerHaptic } from '../src/haptics';
import { toast } from 'sonner';

interface SettingsModalProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, setSettings, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/5 rounded-xl text-zinc-300">
              <SettingsIcon size={20} />
            </div>
            <h2 className="font-bold text-white tracking-wide">Settings</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          
          <div className="flex flex-col gap-2 w-full border-b border-white/5 pb-4">
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="text-sm font-semibold text-white">Push Notifications</h3>
                <p className="text-xs text-zinc-500 mt-1">Enable system notifications for trade signals.</p>
              </div>
              <button 
                onClick={() => {
                  try {
                    if ('Notification' in window) {
                       Notification.requestPermission().then(permission => {
                           if (permission === 'granted') {
                               try {
                                   new Notification("Notifications Enabled", { body: "You will now receive trade alerts." });
                               } catch (err) {
                                   toast.success("Notifications Enabled! (Simulated via Toast)");
                               }
                           } else {
                               toast.error("Browser permission denied. Using in-app toasts instead!");
                           }
                       }).catch(() => {
                           toast.success("In-app notifications are active!");
                       });
                    } else {
                       toast.error("Push notifications not supported by browser. Using in-app toasts!");
                    }
                  } catch (e) {
                    toast.success("In-app notifications are active!");
                  }
                }}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors flex items-center gap-2 text-sm font-medium border border-white/10"
              >
                Enable
              </button>
            </div>
            
            <div className="flex items-center justify-between w-full mt-2 pt-2 border-t border-white/5">
              <div>
                <h3 className="text-sm font-semibold text-white">Test Notification</h3>
                <p className="text-xs text-zinc-500 mt-1">Simulate an instant high-confluence 🐐 trade alert.</p>
              </div>
              <button 
                onClick={() => {
                  try {
                    // Trigger sound safely
                    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    const oscillator = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
                    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
                    oscillator.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    oscillator.start();
                    oscillator.stop(audioCtx.currentTime + 0.15);
                  } catch (err) {}

                  toast("💎 DIAMOND SWING SETUP: EUR_USD 💎", {
                    description: "Score: 10/10 | Entry: 1.09240\nTP1: 1.09800 | SL: 1.08900",
                    duration: 8000,
                  });

                  try {
                    if ('Notification' in window && Notification.permission === 'granted') {
                      new Notification("💎 DIAMOND SWING SETUP: EUR_USD 💎", {
                        body: "Score: 10/10 | Entry: 1.09240\nTP1: 1.09800 | SL: 1.08900"
                      });
                    }
                  } catch (e) {}
                }}
                className="px-4 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-xl transition-colors text-xs font-mono font-bold uppercase tracking-wider"
              >
                Test Alert
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Haptic Feedback</h3>
              <p className="text-xs text-zinc-500 mt-1">Vibrate on mobile devices for actions.</p>
            </div>
            <button 
              onClick={() => {
                const newValue = !settings.hapticFeedback;
                setSettings(prev => ({ ...prev, hapticFeedback: newValue }));
                if (newValue) { triggerHaptic(50); }
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.hapticFeedback ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.hapticFeedback ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Install App (PWA)</h3>
              <p className="text-xs text-zinc-500 mt-1">Install to your home screen.</p>
            </div>
            <button 
              onClick={installPWA}
              className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl transition-colors flex items-center gap-2 text-sm font-medium px-4"
            >
              <Download size={16} />
              Install
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Ambient Mesh</h3>
              <p className="text-xs text-zinc-500 mt-1">Show background color gradients.</p>
            </div>
            <button 
              onClick={() => setSettings(prev => ({ ...prev, showAmbientMesh: !prev.showAmbientMesh }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.showAmbientMesh ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.showAmbientMesh ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
