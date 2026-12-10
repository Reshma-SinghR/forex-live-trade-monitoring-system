const fs = require('fs');
const file = 'components/StageTwoNeuralView.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Remove strict trim checks
content = content.replace(/if \(apiType === 'oanda' && oandaTokenInput\.trim\(\)\)/g, "if (apiType === 'oanda')");
content = content.replace(/if \(!fetchedPrice && apiType === 'twelve_data' && apiKeyInput\.trim\(\)\)/g, "if (!fetchedPrice && apiType === 'twelve_data')");
content = content.replace(/} else if \(apiType === 'twelve_data' && apiKeyInput\.trim\(\)\) {/g, "} else if (apiType === 'twelve_data') {");

// Remove validation blocking
content = content.replace(/if \(\!apiKeyInput\.trim\(\)\) \{\n\s*setTestLog\('Error: Twelve Data API key cannot be blank. Enter a credential string.'\);\n\s*setIsConnected\(false\);\n\s*return;\n\s*\}/g, "");
content = content.replace(/if \(\!oandaTokenInput\.trim\(\)\) \{\n\s*setTestLog\('Error: OANDA access token cannot be blank.'\);\n\s*setIsConnected\(false\);\n\s*return;\n\s*\}/g, "");

fs.writeFileSync(file, content);
console.log("Updated StageTwoNeuralView");
