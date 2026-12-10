const fs = require('fs');
let code = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

let lines = code.split('\n');

function findAndRemove(startMarker, endMarker) {
   let start = -1;
   let end = -1;
   for(let i=0; i<lines.length; i++) {
        if(lines[i].includes(startMarker) && start === -1) {
            start = i;
        }
        if(start !== -1 && i > start && lines[i].includes(endMarker)) {
            end = i;
            break;
        }
   }
   if (start !== -1 && end !== -1) {
       lines.splice(start, end - start + 1);
   }
}

// remove tick stream
findAndRemove('Handle live tick stream historical records', '}, [livePrice, priceDirection]);');

// remove syncLivePrice
findAndRemove('Synchronize live price with selected Feed Provider', '  }, [apiType, selectedPair, oandaEnvironment]);');

// remove fetchOandaOrderBook
findAndRemove('const fetchOandaOrderBook = async () => {', '  };');

// remove fetchSentinelLiveFeeds
findAndRemove('const fetchSentinelLiveFeeds = async () => {', '  }, [activeTab]);');

fs.writeFileSync('components/StageTwoNeuralView.tsx', lines.join('\n'));
console.log('Fixed');
