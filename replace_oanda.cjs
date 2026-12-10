const fs = require('fs');
const glob = require('glob');

const files = glob.sync('components/**/*.tsx');
files.push('server.ts');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;
  
  if (content.includes("'/api/oanda'")) {
    content = content.replace(/const baseUrl = '\/api\/oanda';/g, "const baseUrl = oandaEnvironment === 'practice' ? 'https://api-fxpractice.oanda.com/v3' : 'https://api-fxtrade.oanda.com/v3';");
    changed = true;
  }
  
  if (content.includes("'x-oanda-env'")) {
    content = content.replace(/,\s*'x-oanda-env':\s*oandaEnvironment/g, "");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
}
