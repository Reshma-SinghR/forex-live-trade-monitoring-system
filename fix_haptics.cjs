const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/haptics.ts');
let content = fs.readFileSync(file, 'utf8');
if (content.includes('localStorage')) {
    content = content.replace(/localStorage\./g, 'safeStorage.');
    if (!content.includes('safeStorage')) {
      content = "import { safeStorage } from '../services/storage';\n" + content;
    }
    fs.writeFileSync(file, content);
}
