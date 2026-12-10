const fs = require('fs');
let code = fs.readFileSync('components/Sidebar.tsx', 'utf-8');

code = code.replace(/className="flex flex-col bg-\[#0a0a0c\]\/90/, `onClick={handleMouseEnter}\n          className="flex flex-col bg-[#0a0a0c]/90`);

fs.writeFileSync('components/Sidebar.tsx', code);
