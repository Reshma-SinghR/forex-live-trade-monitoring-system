const fs = require('fs');
const path = 'components/SettingsModal.tsx';
let content = fs.readFileSync(path, 'utf8');

const pushSettingsHtml = `
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Push Notifications</h3>
              <p className="text-xs text-zinc-500 mt-1">Enable system notifications for trade signals.</p>
            </div>
            <button 
              onClick={() => {
                if ('Notification' in window) {
                   Notification.requestPermission().then(permission => {
                       if (permission === 'granted') {
                           new Notification("Notifications Enabled", { body: "You will now receive trade alerts." });
                       } else {
                           alert("Permission denied. Please enable notifications in your browser settings.");
                       }
                   });
                } else {
                   alert("Push notifications are not supported in this browser.");
                }
              }}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors flex items-center gap-2 text-sm font-medium border border-white/10"
            >
              Enable
            </button>
          </div>
`;

if (!content.includes('Push Notifications')) {
    content = content.replace('<div className="flex items-center justify-between">', pushSettingsHtml + '\n          <div className="flex items-center justify-between">');
    fs.writeFileSync(path, content);
    console.log("Patched SettingsModal");
} else {
    console.log("Already patched.");
}
