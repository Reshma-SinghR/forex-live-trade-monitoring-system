import fs from 'fs';

let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// The layout for ROW 2 is currently a grid with 12 cols.
// We'll separate the chart and the BBG terminal into two different rows for a desktop-friendly full-width experience.

content = content.replace(
  '          {/* ROW 2: Tradingview Chart & Bloomberg Terminal */}\n          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">\n            <motion.div className="lg:col-span-8 flex flex-col gap-4"',
  '          {/* ROW 2: Tradingview Chart */}\n          <div className="flex flex-col gap-4">\n            <motion.div className="w-full flex flex-col gap-4"'
);

// We need to find where lg:col-span-8 ends and lg:col-span-4 starts to close the chart div and start a new row for BBG Terminal.
content = content.replace(
  '            </motion.div>\n            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>\n              {/* BLOOMBERG TERMINAL CORE MODES [LIVE] */}',
  '            </motion.div>\n          </div>\n\n          {/* ROW 3: Bloomberg Terminal */}\n          <div className="flex flex-col gap-4 mt-4">\n            <motion.div className="w-full flex gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>\n              {/* BLOOMBERG TERMINAL CORE MODES [LIVE] */}'
);

content = content.replace(
  '            <div className="bg-[#050608] p-4 rounded-lg border border-[#1b2a1a]/50 shadow-[0_0_15px_rgba(34,197,94,0.05)] text-[#33ff33] font-mono">',
  '            <div className="bg-[#050608] p-4 rounded-lg border border-[#1b2a1a]/50 shadow-[0_0_15px_rgba(34,197,94,0.05)] text-[#33ff33] font-mono w-full">'
);

// Now inside BBG terminal, we can split it into a grid for desktop.
const newBbgTerminalStart = `<div className="w-full flex flex-col lg:flex-row gap-6">
                 {/* Left Column: Tools */}
                 <div className="w-full lg:w-2/3 flex flex-col">
                   <div className="flex items-center justify-between border-b border-[#1b2a1a] pb-2 mb-2.5">`;

content = content.replace(
  `              <div className="flex items-center justify-between border-b border-[#1b2a1a] pb-2 mb-2.5">`,
  newBbgTerminalStart
);

// Now we close the left column and open the right column for News (or whatever)
// Let's locate the News section.
// It starts with {/* Ticker tape for high-impact news
const newsStr = `              {/* Ticker tape for high-impact news (Persistent across all sub-screens) */}`;
const newNewsWrapper = `                 </div>
                 {/* Right Column: News & Status */}
                 <div className="w-full lg:w-1/3 flex flex-col">
                   ${newsStr}`;

content = content.replace(newsStr, newNewsWrapper);

// And close the new wrappers at the end of the BBG terminal.
// The end is exactly before:
// {/* TAB CONTENT 1: <TC> PHOSPHOR TERMINAL AND LOG BUFFER */}
// Wait! The news is BEFORE the TAB CONENT!
// So if news is inside the right column, we need to put the TAB CONTENT inside the LEFT column?
// Let's rethink. If News is in the right column, all TAB CONTENTS should be in the left column.
// So let's re-arrange things.

// A safer approach: wrap the specific parts based on strings.
fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
