const fs = require('fs');
const path = require('path');

const storageFile = path.join(__dirname, 'services/storage.ts');
let content = fs.readFileSync(storageFile, 'utf8');

const correctCode = `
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
`;

// Remove the old bad code
const badStart = 'export const safeStorage = {';
const index = content.indexOf(badStart);
if (index !== -1) {
  content = content.substring(0, index);
}
content += correctCode;
fs.writeFileSync(storageFile, content);
console.log('Fixed storage syntax');
