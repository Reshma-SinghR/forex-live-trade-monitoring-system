const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const startIndex = code.indexOf('  // Synchronize live price with selected Feed Provider');
if (startIndex !== -1) {
    const endIndex = code.indexOf('  }, [apiType, selectedPair, oandaEnvironment]);', startIndex);
    if (endIndex !== -1) {
        code = code.substring(0, startIndex) + '  // Disabled syncLivePrice effect per constraints\n  useEffect(() => {}, [apiType, selectedPair, oandaEnvironment]);\n\n' + code.substring(endIndex + 48);
    }
}

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
