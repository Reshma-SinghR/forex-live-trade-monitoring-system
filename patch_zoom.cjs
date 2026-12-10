const fs = require('fs');
let css = fs.readFileSync('index.css', 'utf8');
if (!css.includes('touch-action: manipulation')) {
  css += `\nbutton, a, input, select, textarea, [role="button"] { touch-action: manipulation; }\n`;
  fs.writeFileSync('index.css', css);
}
