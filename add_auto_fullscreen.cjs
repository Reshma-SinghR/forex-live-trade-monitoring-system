const fs = require('fs');
const path = 'App.tsx';
let content = fs.readFileSync(path, 'utf8');

const target = `  useEffect(() => {
  }, []);`;

const replacement = `  useEffect(() => {
    // Attempt auto-fullscreen after 2 seconds
    const timer = setTimeout(() => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((e) => {
          console.warn('Auto-fullscreen prevented by browser policy (requires user interaction first).', e);
        });
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);`;

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(path, content);
    console.log("Success adding auto-fullscreen timeout");
} else {
    console.log("Target not found");
}
