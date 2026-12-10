const fs = require('fs');
let content = fs.readFileSync('components/ACMView.tsx', 'utf-8');

content = content.replace(/score: number;\s*\} \| null>\(null\);/, 'score: number;\n        isActionable?: boolean;\n    } | null>(null);');

fs.writeFileSync('components/ACMView.tsx', content);
