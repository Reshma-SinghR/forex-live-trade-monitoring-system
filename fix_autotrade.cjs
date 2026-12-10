const fs = require('fs');
let code = fs.readFileSync('components/AutoTradeLogView.tsx', 'utf-8');

const replacement = `          <div className="flex items-center gap-2">
            {logs.length > 0 && (Date.now() - new Date(logs[0].timestamp).getTime() < 30000) && logs[0].message.includes('Scanning') ? (
               <>
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                 </span>
                 <span className="text-sm font-medium text-cyan-400 uppercase tracking-widest">{logs[0].message}</span>
               </>
            ) : (
               <>
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                 </span>
                 <span className="text-sm font-medium text-emerald-400 uppercase tracking-widest">SYSTEM IDLE</span>
               </>
            )}
          </div>`;

code = code.replace(/<div className="flex items-center gap-2">\s*<span className="relative flex h-3 w-3">\s*<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"><\/span>\s*<span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"><\/span>\s*<\/span>\s*<span className="text-sm font-medium text-emerald-400">System Online<\/span>\s*<\/div>/, replacement);

fs.writeFileSync('components/AutoTradeLogView.tsx', code);
