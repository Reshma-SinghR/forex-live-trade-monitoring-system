const fs = require('fs');
const path = require('path');

const storageCode = `
export const safeStorage = {
  getItem: (key) => { try { return localStorage.getItem(key); } catch(e) { return null; } },
  setItem: (key, val) => { try { localStorage.setItem(key, val); } catch(e) {} },
  removeItem: (key) => { try { localStorage.removeItem(key); } catch(e) {} },
  clear: () => { try { localStorage.clear(); } catch(e) {} }
};

export const safeSession = {
  getItem: (key) => { try { return sessionStorage.getItem(key); } catch(e) { return null; } },
  setItem: (key, val) => { try { sessionStorage.setItem(key, val); } catch(e) {} },
  removeItem: (key) => { try { sessionStorage.removeItem(key); } catch(e) {} },
  clear: () => { try { sessionStorage.clear(); } catch(e) {} }
};
`;

const storageFile = path.join(__dirname, 'src/services/storage.ts');
let storageContent = fs.readFileSync(storageFile, 'utf8');
storageContent += '\n' + storageCode.replace(/key/g, 'key: string').replace(/val/g, 'val: string');
fs.writeFileSync(storageFile, storageContent);

const files = [
  { p: 'App.tsx', depth: 0 },
  { p: 'src/haptics.ts', depth: 1 },
  { p: 'components/ACMView.tsx', depth: 1 },
  { p: 'components/LibraryView.tsx', depth: 1 },
  { p: 'components/HighConfluenceView.tsx', depth: 1 },
  { p: 'components/JournalView.tsx', depth: 1 }
];

for (const f of files) {
  const filePath = path.join(__dirname, f.p);
  let content = fs.readFileSync(filePath, 'utf8');
  
  content = content.replace(/localStorage\./g, 'safeStorage.');
  content = content.replace(/sessionStorage\./g, 'safeSession.');
  
  const importPath = f.depth === 0 ? './services/storage' : (f.depth === 1 ? '../services/storage' : '../../services/storage');
  
  // add import after the first import or at top
  const importStmt = `import { safeStorage, safeSession } from '${importPath}';\n`;
  if (!content.includes('safeStorage')) { // shouldn't happen, we just replaced it
     continue;
  }
  // check if import already exists
  if (!content.includes(importStmt.trim())) {
    const lines = content.split('\n');
    const firstImportIndex = lines.findIndex(l => l.startsWith('import '));
    if (firstImportIndex !== -1) {
      lines.splice(firstImportIndex + 1, 0, importStmt);
    } else {
      lines.unshift(importStmt);
    }
    content = lines.join('\n');
  }
  
  fs.writeFileSync(filePath, content);
}
console.log('Fixed storage!');
