import { Trade } from '../types';

const TRADES_KEY = 'jus_trades_v1';

export const loadTrades = (): Trade[] => {
  try {
    const data = safeStorage.getItem(TRADES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error loading trades', e);
    return [];
  }
};

export const saveTrades = (trades: Trade[]): void => {
  try {
    safeStorage.setItem(TRADES_KEY, JSON.stringify(trades));
  } catch (e) {
    console.error('Error saving trades', e);
  }
};



export const safeStorage = {
  getItem: (key: string) => { try { return localStorage.getItem(key); } catch(e) { return null; } },
  setItem: (key: string, val: string) => { try { localStorage.setItem(key, val); } catch(e) {} },
  removeItem: (key: string) => { try { localStorage.removeItem(key); } catch(e) {} },
  clear: () => { try { localStorage.clear(); } catch(e) {} }
};

export const safeSession = {
  getItem: (key: string) => { try { return sessionStorage.getItem(key); } catch(e) { return null; } },
  setItem: (key: string, val: string) => { try { sessionStorage.setItem(key, val); } catch(e) {} },
  removeItem: (key: string) => { try { sessionStorage.removeItem(key); } catch(e) {} },
  clear: () => { try { sessionStorage.clear(); } catch(e) {} }
};
