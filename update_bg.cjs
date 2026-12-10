const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

const bgElements = `
      <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-indigo-900/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-rose-900/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="w-full px-4 sm:px-6 md:px-10 py-10 relative z-10">`;

content = content.replace(/<div className="w-full px-4 sm:px-6 md:px-10 py-10 relative z-10">/, bgElements);

fs.writeFileSync('components/NewsView.tsx', content);
