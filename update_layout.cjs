const fs = require('fs');
let code = fs.readFileSync('components/SignalGeneratorView.tsx', 'utf-8');

// Remove scalp filter
code = code.replace(/const scalpTrades = signals\.filter\(t => t\.type === 'Scalp'\);\n/, '');

// Adjust layout grid
code = code.replace(/<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">/, '<div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6">');

// Remove Scalp Section
const scalpStart = code.indexOf('{/* Scalp Section */}');
const swingStart = code.indexOf('{/* Swing Section */}');
if (scalpStart !== -1 && swingStart !== -1) {
    code = code.slice(0, scalpStart) + code.slice(swingStart);
}

// Ensure h-[650px] is updated to maybe h-[800px] or larger
code = code.replace(/h-\[650px\]/g, 'h-[750px]');

fs.writeFileSync('components/SignalGeneratorView.tsx', code);
