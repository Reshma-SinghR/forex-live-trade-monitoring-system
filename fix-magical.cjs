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

let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

let maxIters = 150;
let progress = true;

while(maxIters-- > 0 && progress) {
  const loc = parseTSX(code);
  if (!loc || !loc.line) {
    console.log("No more parse errors!");
    break;
  }
  
  let lines = code.split('\n');
  const errLine = loc.line - 1; 
  console.log(`Trying to fix error at line ${loc.line}: ${loc.reason}`);
  
  progress = false;
  
  // Possible insertions that got deleted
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
        
        // If it parses normally, or the error goes further down
        if (!newLoc || newLoc.line > loc.line) {
            lines = cloned;
            progress = true;
            console.log(`Inserted ${token} at line ${target + 1} -> New error at ${newLoc ? newLoc.line : 'NONE'}`);
            break;
        }
      }
  }
  
  if (progress) {
      code = lines.join('\n');
  } else {
      console.log(`COULD NOT AUTOMAGICALLY FIX line ${loc.line}`);
  }
}

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Automagic fix complete.');
