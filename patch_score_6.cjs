const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(
  /    else if \(hasSweep && hasOBorFVG\) \{\n      score = 7;\n      reasons\.push\(\`Counter-Trend Swing Setup \(Sweep, OB\/FVG\)\`\);\n    \}\n    else \{/g,
  `    else if (hasSweep && hasOBorFVG) {\n      score = 7;\n      reasons.push(\`Counter-Trend Swing Setup (Sweep, OB/FVG)\`);\n    }\n    else if (hasSweep || hasOBorFVG) {\n      score = 6;\n      reasons.push(\`Weak Swing Setup (Missing Sweep or OB/FVG)\`);\n    }\n    else {`
);

code = code.replace(
  /    else if \(hasSweep && hasOBorFVG && hasKillzone\) \{\n      score = 7;\n      reasons\.push\(\`Counter-Trend Scalp Setup \(Sweep, OB\/FVG, Killzone\)\`\);\n    \}\n    else \{/g,
  `    else if (hasSweep && hasOBorFVG && hasKillzone) {\n      score = 7;\n      reasons.push(\`Counter-Trend Scalp Setup (Sweep, OB/FVG, Killzone)\`);\n    }\n    else if ((hasSweep || hasOBorFVG) && hasKillzone) {\n      score = 6;\n      reasons.push(\`Weak Scalp Setup (Missing Sweep or OB/FVG but in Killzone)\`);\n    }\n    else {`
);

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('Added 6/10 logic');
