const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const sText = 'useEffect(() => {\n    const syncLivePrice = async () => {';
const sMatch = code.indexOf(sText);
if (sMatch !== -1) {
  const eText = '}, [apiType, selectedPair, oandaEnvironment]);';
  const eMatch = code.indexOf(eText, sMatch);
  if (eMatch !== -1) {
    code = code.substring(0, sMatch) + code.substring(eMatch + eText.length);
  }
}

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
