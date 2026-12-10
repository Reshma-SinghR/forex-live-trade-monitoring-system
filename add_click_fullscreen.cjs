const fs = require('fs');
const path = 'App.tsx';
let content = fs.readFileSync(path, 'utf8');

const target = `    return () => clearTimeout(timer);
  }, []);`;

const replacement = `    return () => clearTimeout(timer);
  }, []);

  // Browser security requires a user interaction to enter fullscreen. 
  // We'll auto-trigger it on the user's very first click anywhere in the app.
  useEffect(() => {
    const handleFirstClick = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => console.warn(e));
      }
      document.removeEventListener('click', handleFirstClick);
    };
    document.addEventListener('click', handleFirstClick);
    return () => document.removeEventListener('click', handleFirstClick);
  }, []);`;

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(path, content);
    console.log("Success adding click fullscreen fallback");
} else {
    console.log("Target not found");
}
