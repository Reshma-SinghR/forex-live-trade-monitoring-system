const fs = require('fs');
let content = fs.readFileSync('App.tsx', 'utf8');
content = content.replace(
  /const hasReloaded = safeSession\.getItem\('lazy-retry-reload'\);[\s\S]*?throw error;/m,
  `const hasReloaded = safeSession.getItem('lazy-retry-reload');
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
      throw error;`
);
fs.writeFileSync('App.tsx', content);
