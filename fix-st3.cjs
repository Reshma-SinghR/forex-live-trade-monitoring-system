const fs = require('fs');

function fixLine(lines, lineNum, strToInsert) {
    if (lineNum >= 0 && lineNum < lines.length) {
        lines.splice(lineNum, 0, strToInsert);
    }
}

// In the compiler, `error TS1005: ',' expected` at line N usually means line N-1 missed a closing bracket.
// I will just use basic patterns instead.

let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const regexes = [
  { p: /(x-oanda-env': oandaEnvironment\n\s*\})([\n\s]*const data1H)/g, r: '$1\n        });$2' },
  { p: /(x-oanda-env': oandaEnvironment\n\s*\})([\n\s]*const dataPricing)/g, r: '$1\n        });$2' },
  { p: /(\}\s*else\s*\{\s*ctx\.lineTo\(x,\s*y\);\s*\})(\s*ctx\.stroke\(\);)/g, r: '$1\n        });\n$2' },
  { p: /(points\.forEach\(\(p,\s*idx\)\s*=>\s*\{\s*if\s*\(idx\s*===\s*0\)\s*ctx\.moveTo\(p\.x,\s*p\.y\);\s*else\s*ctx\.lineTo\(p\.x,\s*p\.y\);)(\s*ctx\.stroke\(\);)/g, r: '$1\n        });\n$2' },
  { p: /(ctx\.fillRect\(x,\s*y,\s*candleWidth,\s*boxHeight\);)(\s*\})(\s*\}\s*ctx\.stroke\(\);)/g, r: '$1\n$2\n});\n$3' },
  { p: /({ label: '15m', trend: 'neutral' }\s*\],\s*entryPrice: null,\s*stopLoss: null,\s*takeProfit: null,\s*confluence: "")(\s*\})(\s*addLog\(`SUCCESS: Stage 2 S&R neural alignments successfully synchronized.`\);)/g, r: '$1\n$2\n    });\n$3' },
];

regexes.forEach(({p, r}) => {
    content = content.replace(p, r);
});

// Since I have deleted ALL `});` on their own lines, ANY block ending in a closing bracket `}` might actually be `});`
// But we specifically know the errors.
fs.writeFileSync('components/StageTwoNeuralView.tsx', content);
