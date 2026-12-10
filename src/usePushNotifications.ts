import { useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { toast } from 'sonner';

export function usePushNotifications() {
  const initialized = useRef(false);
  const lastSignalId = useRef<string | null>(null);

  useEffect(() => {
    // Request permission safely for push notifications
    try {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          const req = Notification.requestPermission();
          if (req && req.catch) {
            req.catch((err) => {
              console.warn("Notification.requestPermission failed or was blocked by policy:", err);
            });
          }
        }
      }
    } catch (e) {
      console.warn("Notification permission checking is restricted in this sandboxed iframe environment.", e);
    }

    if (!db) return; // If firebase fails to initialize

    const q = query(
      collection(db, 'signals'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) return;
      
      const doc = snapshot.docs[0];
      const data = doc.data();
      const signalId = doc.id;

      // Skip the initial load to avoid triggering old signals on startup
      if (!initialized.current) {
        initialized.current = true;
        lastSignalId.current = signalId;
        return;
      }

      // Check if it's a new signal
      if (signalId !== lastSignalId.current) {
        lastSignalId.current = signalId;
        
        const type = data.type || 'Trade Signal';
        const pair = data.pair || '';
        const dir = data.direction?.toUpperCase() || '';
        const score = data.score || 0;
        const entry = data.entry || '';
        
        let title = `🐐 New ${type} Setup: ${pair} ${dir}`;
        if (score >= 10) {
          if (type === 'Swing') {
             title = `💎🌊 DIAMOND SWING SETUP: ${pair} 🌊💎`;
          } else {
             title = `💎 DIAMOND ${type} SETUP: ${pair} 💎`;
          }
        } else if (type === 'Swing') {
           title = `🌊 SWING SETUP: ${pair} 🌊`;
        }
        
        const body = `Score: ${score}/10 | Entry: ${entry}\nTP1: ${data.tp1 || ''} | SL: ${data.sl || ''}`;
        
        // Always show the beautiful in-app toast notification using sonner (guaranteed to show in iframe)
        toast(title, {
            description: body,
            duration: 10000,
        });

        // Attempt a subtle notification sound if audio context is allowed
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
          gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.start();
          oscillator.stop(audioCtx.currentTime + 0.15);
        } catch (soundErr) {
          // Playback blocked or not supported, fail silently
        }

        // Show native notification if permitted
        try {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
              body
            });
          }
        } catch (e) {
          console.warn("Native Notification block by browser/iframe policy:", e);
        }
      }
    }, (error) => {
      console.error("Firestore onSnapshot error for signals subscription:", error);
    });

    return () => unsubscribe();
  }, []);
}
