const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (f === 'node_modules' || f === '.git' || f === 'dist') return;
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('.', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let altered = false;
    
    if (content.includes('@google/genai')) {
      content = content.replace(/import\s+\{.*\}\s+from\s+['"]@google\/genai['"];?\n?/g, '');
      content = content.replace(/const\s+ai\s*=\s*new\s+GoogleGenAI\([^)]*\);?/g, '');
      content = content.replace(/const\s+\{\s*GoogleGenAI\s*\}\s*=\s*await\s+import\(['"]@google\/genai['"]\);?/g, '');
      altered = true;
    }
    
    if (altered) {
      fs.writeFileSync(filePath, content);
      console.log('Fixed', filePath);
    }
  }
});
