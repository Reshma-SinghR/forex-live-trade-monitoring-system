const fs = require('fs');
let appContent = fs.readFileSync('App.tsx', 'utf8');

// Replace the motion.div wrapper
appContent = appContent.replace(/<AnimatePresence mode="wait">[\s\S]*?<motion\.div[\s\S]*?className="flex-1 h-full"\s*>([\s\S]*?)<\/motion\.div>[\s\S]*?<\/AnimatePresence>/g, 
  '<div className="flex-1 h-full opacity-100">$1</div>');

fs.writeFileSync('App.tsx', appContent);
