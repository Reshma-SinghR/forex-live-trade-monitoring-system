const fs = require('fs');
let code = fs.readFileSync('components/HighConfluenceView.tsx', 'utf-8');

// Replace typing
code = code.replace(/'Swing' \| 'Scalp'/g, "'Swing'");

// Remove the toggle button
const toggleRegex = /<div className="flex bg-zinc-900\/80 p-1 rounded-full border border-white\/10">[\s\S]*?<\/button>\s*<\/div>/;
code = code.replace(toggleRegex, '');

// Fix caching logic
code = code.replace(/const key = tradingStyle === 'Scalp' \? 'jus_scalp_confluence_cache' : 'jus_high_confluence_cache';/g, "const key = 'jus_high_confluence_cache';");

// Fix calculateUrgency
code = code.replace(/if \(tradingStyle === 'Scalp'\) \{[\s\S]*?\} else \{/g, '');
// And remove the closing brace for the else. Actually let's just do a string replacement.
