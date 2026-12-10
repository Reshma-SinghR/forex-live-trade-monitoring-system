const fs = require('fs');
const glob = require('glob');

const files = glob.sync('components/**/*.tsx');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;
  
  if (content.match(/oandaEnvironment === 'practice' \? 'https:\/\/api-fxpractice.oanda.com\/v3' : 'https:\/\/api-fxtrade.oanda.com\/v3'/ig)) {
    content = content.replace(/const baseUrl = oandaEnvironment === 'practice' \? 'https:\/\/api-fxpractice.oanda.com\/v3' : 'https:\/\/api-fxtrade.oanda.com\/v3'/g, 'const baseUrl = \"/api/oanda\"');
    content = content.replace(/'Authorization': `Bearer \$\{token\}`/g, "'Authorization': `Bearer ${token}`,\n            'x-oanda-env': oandaEnvironment");
    content = content.replace(/'Authorization': `Bearer \$\{oandaTokenInput.trim\(\)\}`/g, "'Authorization': `Bearer ${oandaTokenInput.trim()}`,\n            'x-oanda-env': oandaEnvironment");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log(`Reverted Oanda proxy in ${file}`);
  }
}
