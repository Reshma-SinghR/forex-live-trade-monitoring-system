const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

// Update MOCK_NEWS to have IST times
content = content.replace(/const MOCK_NEWS: NewsEvent\[\] = \[.*?\];/s, `const MOCK_NEWS: NewsEvent[] = [
  { title: 'Core CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', forecast: '0.3%', previous: '0.4%' },
  { title: 'CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', forecast: '0.4%', previous: '0.4%' },
  { title: 'BOJ Press Conference', impact: 'High', date: 'Tue', time: 'Tentative', currency: 'JPY' },
  { title: 'Unemployment Claims', impact: 'Medium', date: 'Wed', time: '07:00 PM', currency: 'USD', forecast: '215K', previous: '211K' },
  { title: 'ECB Press Conference', impact: 'High', date: 'Thu', time: '07:15 PM', currency: 'EUR' },
  { title: 'Main Refinancing Rate', impact: 'High', date: 'Thu', time: '06:45 PM', currency: 'EUR', forecast: '4.50%', previous: '4.50%' },
  { title: 'Retail Sales m/m', impact: 'Medium', date: 'Fri', time: '12:30 PM', currency: 'GBP', forecast: '0.3%', previous: '0.0%' },
  { title: 'Building Permits', impact: 'Low', date: 'Fri', time: '07:00 PM', currency: 'USD', forecast: '1.51M', previous: '1.49M' },
  { title: 'Non-Farm Employment Change', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', forecast: '180K', previous: '275K' },
  { title: 'Unemployment Rate', impact: 'High', date: 'Tue', time: '07:00 PM', currency: 'USD', forecast: '3.9%', previous: '3.9%' },
  { title: 'RBA Cash Rate', impact: 'Medium', date: 'Wed', time: '10:00 AM', currency: 'AUD', forecast: '4.35%', previous: '4.35%' },
  { title: 'BOC Rate Decision', impact: 'High', date: 'Thu', time: '08:30 PM', currency: 'CAD', forecast: '5.00%', previous: '5.00%' },
  { title: 'SNB Rate Decision', impact: 'Medium', date: 'Fri', time: '02:00 PM', currency: 'CHF', forecast: '1.50%', previous: '1.75%' },
  { title: 'RBNZ Rate Decision', impact: 'High', date: 'Mon', time: '07:30 AM', currency: 'NZD', forecast: '5.50%', previous: '5.50%' },
];`);

// Change colors to exactly match Forex Factory: High (Red), Medium (Orange), Low (Yellow)
content = content.replace(/case 'Medium': return 'text-yellow-500';/, "case 'Medium': return 'text-orange-500';");
content = content.replace(/case 'Low': return 'text-emerald-500';/, "case 'Low': return 'text-yellow-500';");

content = content.replace(/\{f === 'Medium' && <Folder size=\{14\} className="text-yellow-500 fill-yellow-500" \/>\}/, "{f === 'Medium' && <Folder size={14} className=\"text-orange-500 fill-orange-500\" />}");
content = content.replace(/\{f === 'Low' && <Folder size=\{14\} className="text-emerald-500 fill-emerald-500" \/>\}/, "{f === 'Low' && <Folder size={14} className=\"text-yellow-500 fill-yellow-500\" />}");

// Add IST to the clock header or right above the time in list
// In the list: <span className="text-[10px] uppercase opacity-70 mt-1">{news.time.split(' ')[1] || ''}</span>
// Let's add IST next to the time
content = content.replace(/<span className="text-sm leading-none">\{news\.time\.split\(' '\)\[0\]\}<\/span>\n\s*<span className="text-\[10px\] uppercase opacity-70 mt-1">\{news\.time\.split\(' '\)\[1\] \|\| ''\}<\/span>/, `<span className="text-sm leading-none">{news.time.split(' ')[0]}</span>
                        <span className="text-[10px] uppercase opacity-70 mt-1">{news.time.split(' ')[1] || ''} {news.time !== 'Tentative' && news.time !== 'All Day' ? 'IST' : ''}</span>`);

// Update timezone header in global macro
content = content.replace(/Institutional Forex Insights & Economic Calendar/, 'Institutional Forex Insights & Economic Calendar (Times in IST)');

fs.writeFileSync('components/NewsView.tsx', content);
