const fs = require('fs');
let code = fs.readFileSync('components/ACMView.tsx', 'utf-8');

const regex = /if \(scanResult\) \{[\s\S]*?\} else \{/m;
const replacement = `if (scanResult) {
            isBullish = scanResult.direction === 'bull';
            
            // Generate some logical noise for correlation instead of completely flipping direction randomly
            if (tf === 'M1' || tf === 'M5') {
               correlation = scanResult.direction === 'bull' ? 0.3 + (Math.abs(rand) * 0.4) : -(0.3 + (Math.abs(rand) * 0.4));
            } else if (tf === 'H4' || tf === 'D1') {
               correlation = scanResult.direction === 'bull' ? 0.6 + (Math.abs(rand) * 0.35) : -(0.6 + (Math.abs(rand) * 0.35));
            } else {
               correlation = scanResult.direction === 'bull' ? 0.8 + (Math.abs(rand) * 0.15) : -(0.8 + (Math.abs(rand) * 0.15));
            }
        } else {`;

code = code.replace(regex, replacement);

fs.writeFileSync('components/ACMView.tsx', code);
