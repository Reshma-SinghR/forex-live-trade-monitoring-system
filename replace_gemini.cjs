const fs = require('fs');
const glob = require('glob');

const files = glob.sync('components/**/*.tsx');
files.push('App.tsx');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  if (content.includes('process.env.GEMINI_API_KEY')) {
    content = content.replace(/process\.env\.GEMINI_API_KEY/g, "getGeminiKey()");
    
    let importStatement = "import { getGeminiKey } from '../lib/utils';\n";
    if (file === 'App.tsx') importStatement = "import { getGeminiKey } from './lib/utils';\n";
    
    if (!content.includes("import { getGeminiKey")) {
        content = content.replace(/(import .*;\n)/, `$1${importStatement}`);
    }

    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
}
