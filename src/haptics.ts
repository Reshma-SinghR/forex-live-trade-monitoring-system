import { safeStorage, safeSession } from '../services/storage';

export const triggerHaptic = (pattern: number | number[] = 15) => {
    try {
        const saved = safeStorage.getItem('jus_app_settings');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.hapticFeedback === false) return; // return if explicitly disabled
        }
        
        if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(pattern);
        }
    } catch (e) {
        // ignore
    }
};
