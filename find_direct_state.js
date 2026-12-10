const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const stat = fs.statSync(path.join(dir, file));
    if (stat.isDirectory()) {
      if (!['node_modules', '.git', 'dist'].includes(file)) {
        walk(path.join(dir, file), fileList);
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      fileList.push(path.join(dir, file));
    }
  }
  return fileList;
}

const files = walk('./src').concat(walk('./components')).concat(['./App.tsx']);

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  
  let inComponent = false;
  let inHookOrFunction = 0;
  
  for (let i = 0; i < lines.length; i++) {
     const line = lines[i];
     if (line.includes('export const ') && line.includes('=> {')) {
        inComponent = true;
     }

     if (inComponent) {
         // rough heuristic: if we see setSomething(...) and we are not apparently inside an effect/handler
         if (line.match(/\bset[A-Z][a-zA-Z0-9]*\([^)]*\);/)) {
            // does this line have a block opening on the same line? 
            if (!line.includes('=>') && !line.includes('function')) {
               console.log(`${file}:${i+1}: ${line.trim()}`);
            }
         }
     }
  }
});
