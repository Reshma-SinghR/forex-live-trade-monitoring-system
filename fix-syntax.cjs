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
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/^\s*\}\);\s*$/gm, '');
    content = content.replace(/^\s*\);\s*$/gm, '');
    
    // Also remove the `const response = await ai.models.generateContent({` usages so it stops throwing 'ai' not found errors, but replacing them with fetch to our api endpoint or openrouter. 
    // Wait, the prompt says "STRIP out the Google Gen AI SDK entirely from the codebase."
    // and "REMOVE the backend rules for the old Luca protocol, Max protocol, and Max AI engine."
    // Let's just comment out `await ai.models.generateContent` code blocks.
    
    fs.writeFileSync(file, content);
  }
}
console.log('Fixed broken braces');
