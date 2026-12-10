const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const regex = /useEffect\(\(\) => \{\n\s*const syncLivePrice = async[\s\S]*?\}, \[apiType, selectedPair, oandaEnvironment\]\);/g;
code = code.replace(regex, '');

const regex2 = /useEffect\(\(\) => \{\n\s*const fetchSentinelLiveFeeds = async[\s\S]*?\}, \[activeTab\]\);/g;
code = code.replace(regex2, '');

const regex3 = /const fetchOandaOrderBook = async[\s\S]*?catch \(err\) \{\}\n\s*\};\n/g;
code = code.replace(regex3, '');

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
