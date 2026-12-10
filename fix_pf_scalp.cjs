const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf-8');

code = code.replace(/'Combined' \| 'Swing'/g, "'Combined' | 'Scalp' | 'Swing'");
code = code.replace(/\['Combined', 'Swing'\]/g, "['Combined', 'Scalp', 'Swing']");

fs.writeFileSync('components/PropFirmView.tsx', code);
