const fs = require('fs');

const files = [
  'components/AIAssistant.tsx',
  'components/AnalyzerView.tsx',
  'components/DeepScanView.tsx',
  'components/DemoTradingView.tsx',
  'components/EconomicCalendar.tsx',
  'components/HighConfluenceView.tsx',
  'components/JournalView.tsx',
  'components/LibraryView.tsx',
  'components/LiveMarketView.tsx',
  'components/LucaEducationalWidget.tsx',
  'components/LucaProtocolView.tsx',
  'components/LucaVoice.tsx',
  'components/PatternDNAView.tsx',
  'components/PropFirmView.tsx',
  'components/RiskDeskView.tsx',
  'components/SentinelView.tsx',
  'components/SettingsView.tsx',
  'components/StageTwoNeuralView.tsx',
  'components/TradeModal.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Fix setFormData missing });
  content = content.replace(/(highestPrice:\s*0,\s*lowestPrice:\s*0)\n(\s*const\s+\[)/g, '$1\n  });\n$2');
  content = content.replace(/(highestPrice:\s*0,\s*lowestPrice:\s*0)\n(\s*setError)/g, '$1\n    };\n$2');

  // Fix confetti missing });
  content = content.replace(/(colors:\s*\['[^\]]+'\s*,\s*'[^\]]+'\s*,\s*'[^\]]+'\])\n(\s*setTimeout)/g, '$1\n    });\n$2');

  // Fix ai.models.generateContent missing });
  content = content.replace(/(config:\s*\{[^}]+\})\n/g, '$1\n          });\n');
  
  // Fix empty try blocks or missing catch
  content = content.replace(/try\s*\{\s*incrementApiUsage\(\);\s*(.*?)(\s*\}\s*finally\s*\{|\s*\}?\s*catch)/s, (match, p1, p2) => {
    // don't mess it up though
    return match;
  });

  fs.writeFileSync(file, content);
}
console.log('Fixed patterns');
