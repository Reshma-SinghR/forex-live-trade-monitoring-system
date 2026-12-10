const fs = require('fs');
let code = fs.readFileSync('index.tsx', 'utf8');
code = `import { triggerHaptic } from './src/haptics';\n` + code;
code = code.replace('function AppWrapper() {', `// Global haptic feedback listener\nif (typeof window !== 'undefined') {\n  window.addEventListener('pointerdown', (e) => {\n    const target = e.target as HTMLElement;\n    const isInteractive = target.closest('button, a, input, select, [role=\"button\"], .interactive, [tabindex]');\n    if (isInteractive) {\n      triggerHaptic(10);\n    }\n  });\n}\n\nfunction AppWrapper() {`);
fs.writeFileSync('index.tsx', code);
