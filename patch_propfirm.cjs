const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf8');
code = code.replace(
  /const initializeConfig = async \(\) => \{[\s\S]*?initializeConfig\(\);/m,
  `const initializeConfig = async () => {
      try {
        const configRef = doc(db, 'config', 'default');
        const snap = await getDoc(configRef);
        if (!snap.exists()) {
          await setDoc(configRef, { initialBalance: 5000, selectedFirmId: 'goat' });
        }
      } catch (e) {
        console.warn("Failed to initialize config:", e);
      }
    };
    initializeConfig();`
);
fs.writeFileSync('components/PropFirmView.tsx', code);
