const fs = require('fs');
let code = fs.readFileSync('components/ACMView.tsx', 'utf-8');

const replacement = `if (scanResult) {
            isBullish = scanResult.direction === 'bull';
            
            // Adjust tfScore randomly for display if needed, we'll just not use correlation
            let correlation = 0;
            if (tf === 'M1' || tf === 'M5') {
               correlation = scanResult.direction === 'bull' ? 0.3 + (Math.abs(rand) * 0.4) : -(0.3 + (Math.abs(rand) * 0.4));
            } else if (tf === 'H4' || tf === 'D1') {
               correlation = scanResult.direction === 'bull' ? 0.6 + (Math.abs(rand) * 0.35) : -(0.6 + (Math.abs(rand) * 0.35));
            } else {
               correlation = scanResult.direction === 'bull' ? 0.8 + (Math.abs(rand) * 0.15) : -(0.8 + (Math.abs(rand) * 0.15));
            }
            
            // Apply it to isBullish logic or discard
            if (correlation < 0) {
                isBullish = false;
            } else {
                isBullish = true;
            }
        } else {`;

code = code.replace(/if \(scanResult\) \{[\s\S]*?\} else \{/m, replacement);

fs.writeFileSync('components/ACMView.tsx', code);
