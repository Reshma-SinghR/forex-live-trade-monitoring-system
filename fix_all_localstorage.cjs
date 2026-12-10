const fs = require('fs');
const path = require('path');

const storageFile = path.join(__dirname, 'services/storage.ts');
let storageContent = fs.readFileSync(storageFile, 'utf8');

// Replace direct localStorage calls in storage.ts
storageContent = storageContent.replace(/localStorage\.getItem\(TRADES_KEY\)/g, 'safeStorage.getItem(TRADES_KEY)');
storageContent = storageContent.replace(/localStorage\.setItem\(TRADES_KEY/g, 'safeStorage.setItem(TRADES_KEY');
storageContent = storageContent.replace(/localStorage\.getItem\(SETTINGS_KEY\)/g, 'safeStorage.getItem(SETTINGS_KEY)');
storageContent = storageContent.replace(/localStorage\.setItem\(SETTINGS_KEY/g, 'safeStorage.setItem(SETTINGS_KEY');

fs.writeFileSync(storageFile, storageContent);

const filesToFix = [
  'lib/utils.ts',
  'components/SettingsView.tsx',
  'components/JournalView.tsx',
  'components/IronVaultView.tsx',
  'components/LucaProtocolView.tsx',
  'components/LibraryView.tsx',
  'components/HighConfluenceView.tsx',
  'components/TradingViewWidget.tsx',
  'components/StageTwoNeuralView.tsx',
  'components/DashboardView.tsx',
  'components/EconomicCalendar.tsx'
];

for (const file of filesToFix) {
  const p = path.join(__dirname, file);
  if (fs.existsSync(p)) {
    let c = fs.readFileSync(p, 'utf8');
    let hasChanges = false;
    if (c.includes('localStorage.')) {
      c = c.replace(/localStorage\./g, 'safeStorage.');
      hasChanges = true;
    }
    if (hasChanges) {
      if (!c.includes('safeStorage')) {
        let depth = file.split('/').length - 1;
        let importPath = depth === 1 ? '../services/storage' : (depth === 2 ? '../../services/storage' : './services/storage');
        c = `import { safeStorage } from '${importPath}';\n` + c;
      }
      fs.writeFileSync(p, c);
      console.log(`Fixed ${file}`);
    }
  }
}
