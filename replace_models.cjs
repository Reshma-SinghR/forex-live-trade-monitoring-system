const fs = require('fs');
const glob = require('glob');

const files = glob.sync('components/**/*.tsx');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;
  
  if (content.match(/gemini-3.*-pro-preview/ig)) {
    content = content.replace(/gemini-3.*-pro-preview/ig, 'gemini-2.5-pro');
    changed = true;
  }
  
  if (content.match(/gemini-3.*-flash-preview/ig)) {
    content = content.replace(/gemini-3.*-flash-preview/ig, 'gemini-2.5-flash');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log(`Updated model in ${file}`);
  }
}
