const fs = require('fs');
const parser = require('@babel/parser');

function parseTSX(code) {
  try {
    parser.parse(code, {
      sourceType: 'module',
      plugins: ['typescript', 'jsx']
    });
    return null; // OK
  } catch(e) {
    return { line: e.loc?.line, col: e.loc?.column, reason: e.message }; // Error location
  }
}

const filesToFix = [
  'components/LucaVoice.tsx',
  'components/PatternDNAView.tsx',
  'components/PropFirmView.tsx',
  'components/RiskDeskView.tsx',
  'components/SentinelView.tsx',
  'components/SettingsView.tsx',
  'components/StageTwoNeuralView.tsx',
  'components/TradeModal.tsx',
  'components/AnalyzerView.tsx',
  'components/LiveMarketView.tsx'
];

for(let file of filesToFix) {
    if (!fs.existsSync(file)) continue;
    let code = fs.readFileSync(file, 'utf8');

    let maxIters = 60;
    let progress = true;

    while(maxIters-- > 0 && progress) {
      const loc = parseTSX(code);
      if (!loc || !loc.line) {
        break;
      }
      
      let lines = code.split('\n');
      const errLine = loc.line - 1; 
      
      progress = false;
      
      const tokens = ['});', '}', ');', '};', ']'];
      
      for(let token of tokens) {
          if (progress) break;
          for(let offset = 0; offset >= -2; offset--) {
            let target = errLine + offset;
            if (target < 0) continue;
            
            let cloned = [...lines];
            cloned[target] = cloned[target] + '\n' + token;
            
            let testCode = cloned.join('\n');
            let newLoc = parseTSX(testCode);
            
            if (!newLoc || newLoc.line > loc.line) {
                lines = cloned;
                progress = true;
                break;
            }
          }
      }
      
      if (progress) {
          code = lines.join('\n');
      }
    }

    fs.writeFileSync(file, code);
    console.log(`Finished automagic fix on ${file}`);
}
