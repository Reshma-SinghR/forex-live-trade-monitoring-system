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

for (let file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');

  // Any line that ends with `</div>` or `</Fragment>` or `</> ` or `</...>` and the next line is `}` or `export` etc.
  // Wait, I can just find where we match `</\w+>\n` followed by `^\}$` and insert `);`?
  // Let's just find `return (` and count parentheses? No, that's complex.
  
  // Just find common patterns where `);` was dropped.
  // 1) End of components
  content = content.replace(/(<\/[a-zA-Z0-9_]+>|<>)\n(\}\s*$|\}\s*;?$|\};\s*$|^\s*\w+\.displayName)/gm, '$1\n  );\n$2');
  
  // 2) return (...) blocks for map functions
  content = content.replace(/(<\/[a-zA-Z0-9_]+>)(?=\n\s*\})/g, '$1\n  );'); // Wait, that might replace legitimate `</div>\n}` ? Yes if it was an implicit return, but implicit returns don't have `;` or `return (`.

  // Let's be smart. Any JSX closing tag followed by a closing brace for an arrow function
  content = content.replace(/(\n\s*<\/[^>]+>)\n(\s*\})/g, '$1\n  );\n$2');

  fs.writeFileSync(file, content);
}

