const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// We just replace everything inside useEffect with empty space for the ones causing issues.
code = code.replace(/useEffect\(\(\) => {\n\s*\/\/ const macroTimer[\s\S]*?}, \[priceDirection\]\);/g, '');
code = code.replace(/useEffect\(\(\) => {\n\s*const syncLivePrice[\s\S]*?}, \[apiType, selectedPair, oandaEnvironment\]\);/g, '');
code = code.replace(/useEffect\(\(\) => {\n\s*const fetchSentinelLiveFeeds = async \(\) => {[\s\S]*?}, \[activeTab\]\);/g, '');

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
