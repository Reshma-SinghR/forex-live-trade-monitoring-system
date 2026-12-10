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
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  let openBraces = 0;
  let inComponent = false;
  let inEffectHook = false;
  let inReturn = false;
  
  lines.forEach((line, index) => {
    // simplified check: look for things like `setLoading(true);` or `onUpdate(` without `() =>`
    if (line.match(/^\s*(set[A-Z]\w*|on[A-Z]\w*)\s*\(/)) {
       // if it does not contain `=>` or `useEffect`
       if (!line.includes('=>') && !line.includes('useEffect') && !line.includes('function ')) {
           console.log(`${file}:${index+1}: ` + line.trim());
       }
    }
    // Also look for `useEffect(() => { ... })` NO ARRAY
    if (line.includes('useEffect(')) {
        let text = lines.slice(index, index+5).join(' ');
        if (!text.includes('],') && !text.includes('])') && !text.includes('} )') && !text.includes('}[') && !text.includes('}, [')) {
           console.log(`POTENTIAL NO-DEP EFFECT ${file}:${index+1}: ` + line.trim());
        }
    }
  });
});
