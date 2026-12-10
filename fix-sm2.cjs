const fs = require('fs');

let c = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

c = c.replace(/description: \`\$\{tf\} Strong Peak \(Resistance\)\`/g, 'description: \`\$\{tf\} Strong Peak (Resistance)\`\n          });');
c = c.replace(/description: \`\$\{tf\} Strong Valley \(Support\)\`/g, 'description: \`\$\{tf\} Strong Valley (Support)\`\n          });');

c = c.replace(/('x-oanda-env': oandaEnvironment\n\s*\})(\n\s*const data1D)/g, '$1\n        });$2');
c = c.replace(/('x-oanda-env': oandaEnvironment\n\s*\})(\n\s*const data4H)/g, '$1\n        });$2');

// TS1128 at 687
// Let's assume there are missing returns.

fs.writeFileSync('components/StageTwoNeuralView.tsx', c);
