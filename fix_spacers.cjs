const fs = require('fs');
let appContent = fs.readFileSync('App.tsx', 'utf8');
appContent = appContent.replace(/<div className="w-\[88px\] h-full shrink-0 pointer-events-none hidden lg:block" \/>/g, '');
fs.writeFileSync('App.tsx', appContent);
