const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// Use a more aggressive approach to remove syncLivePrice and others.
// Find the exact strings and slice.
function removeBlock(code, startStr, endStr) {
  let startIdx = code.indexOf(startStr);
  if (startIdx === -1) return code;
  let endIdx = code.indexOf(endStr, startIdx);
  if (endIdx === -1) return code;
  return code.substring(0, startIdx) + code.substring(endIdx + endStr.length);
}

// 1. the syncLivePrice useEffect.
code = removeBlock(code, 
  '  // Synchronize live price with selected Feed Provider', 
  '    // return () => clearInterval(syncInterval);\n  }, [apiType, selectedPair, oandaEnvironment]);'
);

// 2. Fetch Oanda Order Book
code = removeBlock(code,
  '    const fetchOandaOrderBook = async () => {',
  '      } catch (err) {}\n    };'
);

// 3. fetchSentinelLiveFeeds
code = removeBlock(code,
  '  useEffect(() => {\n    const fetchSentinelLiveFeeds = async () => {',
  '  }, [activeTab]);'
);

fs.writeFileSync('components/StageTwoNeuralView.tsx', code);
console.log('Fixed');
