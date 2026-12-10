const fs = require('fs');

let code = fs.readFileSync('components/LiveMarketView.tsx', 'utf8');

// Strip out ProtocolSwitcher component entirely
code = code.replace(/export const ProtocolSwitcher[\s\S]*?\}\);\s*\}\);/g, ''); // Wait, I will just delete it simply.

// Remove useProtocol
code = code.replace(/const \{ stage, setStage \} = useProtocol\(\);\n/g, '');

// Replace protocol words
code = code.replace(/Max Protocol/ig, 'Diagnostic');
code = code.replace(/Luca Protocol/ig, 'Diagnostic');
code = code.replace(/Roading Protocol/ig, 'Diagnostic');
code = code.replace(/Rordin Protocol/ig, 'Diagnostic');
code = code.replace(/executionProtocol/g, 'executionLogic');
code = code.replace(/ProtocolDecisionMatrix/g, 'DecisionMatrix');
code = code.replace(/Protocol Live:/g, 'System Live:');
code = code.replace(/18-LAYER PROTOCOL/ig, '18-LAYER SYSTEM');
code = code.replace(/Protocol Layer/ig, 'System Layer');
code = code.replace(/useProtocol/g, '/* useProtocol */'); // Make sure imports are gone

fs.writeFileSync('components/LiveMarketView.tsx', code);

// HighConfluenceView
let hcCode = fs.readFileSync('components/HighConfluenceView.tsx', 'utf8');
hcCode = hcCode.replace(/Max Protocol/ig, 'Diagnostic');
hcCode = hcCode.replace(/Luca Protocol/ig, 'Diagnostic');
hcCode = hcCode.replace(/Roading Protocol/ig, 'Diagnostic');
hcCode = hcCode.replace(/Rordin Protocol/ig, 'Diagnostic');
hcCode = hcCode.replace(/executionProtocol/g, 'executionLogic');
hcCode = hcCode.replace(/Protocol/ig, 'System');

fs.writeFileSync('components/HighConfluenceView.tsx', hcCode);
