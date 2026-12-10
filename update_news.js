const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

// replace blue with indigo
content = content.replace(/blue/g, 'indigo');

// We need to add dates and implement a date filter.
// First, update MOCK_NEWS to include dates.
content = content.replace(/const MOCK_NEWS.*?\];/s, `const MOCK_NEWS: NewsEvent[] = [
  { title: 'Core CPI m/m', impact: 'High', date: 'Yesterday', time: '08:30 AM', currency: 'USD', forecast: '0.3%', previous: '0.4%' },
  { title: 'CPI m/m', impact: 'High', date: 'Yesterday', time: '08:30 AM', currency: 'USD', forecast: '0.4%', previous: '0.4%' },
  { title: 'CPI y/y', impact: 'High', date: 'Yesterday', time: '08:30 AM', currency: 'USD', forecast: '3.1%', previous: '3.2%' },
  { title: 'Unemployment Claims', impact: 'Medium', date: 'Today', time: '08:30 AM', currency: 'USD', forecast: '215K', previous: '211K' },
  { title: 'ECB Press Conference', impact: 'High', date: 'Today', time: '08:45 AM', currency: 'EUR' },
  { title: 'Main Refinancing Rate', impact: 'High', date: 'Today', time: '08:15 AM', currency: 'EUR', forecast: '4.50%', previous: '4.50%' },
  { title: 'Retail Sales m/m', impact: 'Medium', date: 'Tomorrow', time: '03:00 AM', currency: 'GBP', forecast: '0.3%', previous: '0.0%' },
  { title: 'BOJ Press Conference', impact: 'High', date: 'Tomorrow', time: 'Tentative', currency: 'JPY' },
  { title: 'OPEC Meetings', impact: 'High', date: 'Tomorrow', time: 'All Day', currency: 'ALL' },
  { title: 'Building Permits', impact: 'Low', date: 'Next Week', time: '08:30 AM', currency: 'USD', forecast: '1.51M', previous: '1.49M' },
  { title: 'Non-Farm Employment Change', impact: 'High', date: 'Next Week', time: '08:30 AM', currency: 'USD', forecast: '180K', previous: '275K' },
  { title: 'Unemployment Rate', impact: 'High', date: 'Next Week', time: '08:30 AM', currency: 'USD', forecast: '3.9%', previous: '3.9%' },
];`);

// Add dateFilter state
content = content.replace(/const \[filter, setFilter\] = useState<.*?>\('All'\);/, `const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Yesterday' | 'Today' | 'Tomorrow' | 'Next Week'>('Today');`);

// Update filteredNews logic
content = content.replace(/const filteredNews = MOCK_NEWS\.filter\(news => \{.*?\n  \}\);/s, `const filteredNews = MOCK_NEWS.filter(news => {
    if (dateFilter !== 'All' && news.date !== dateFilter) return false;
    if (filter !== 'All' && news.impact !== filter) return false;
    if (searchQuery && !news.title.toLowerCase().includes(searchQuery.toLowerCase()) && !news.currency.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });`);

// Update UI to add Date Filter buttons
content = content.replace(/<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">/, `<div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar w-full">
                  {['Yesterday', 'Today', 'Tomorrow', 'Next Week', 'All'].map(d => (
                    <button
                      key={d}
                      onClick={() => setDateFilter(d as any)}
                      className={\`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-2 \${
                        dateFilter === d 
                          ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                          : 'bg-[#121214] border border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white'
                      }\`}
                    >
                      <Calendar size={14} />
                      {d}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">`);

// Close the newly opened div
content = content.replace(/<\/div>\n\n              <div className="space-y-3">/, `</div>\n              </div>\n\n              <div className="space-y-3">`);

// Replace Calendar filter buttons background class `bg-indigo-600` to be red for Impact if selected (or keep it white)
content = content.replace(/bg-indigo-600 text-white shadow-\[0_0_20px_rgba\(37,99,235,0\.3\)\]/, `bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)]`);
content = content.replace(/bg-indigo-500\/50/g, 'bg-indigo-500/50');
content = content.replace(/text-indigo-400/g, 'text-indigo-400');
content = content.replace(/bg-indigo-900\/20/g, 'bg-indigo-900/20');

// Add "Today", "Tomorrow" labels in the list maybe? Or just keep it as is.
// I will show the date on the card
content = content.replace(/<span className="text-xs uppercase opacity-70">\{news.time.split\(' '\)\[1\] \|\| ''\}<\/span>/, `<span className="text-xs uppercase opacity-70">{news.time.split(' ')[1] || ''}</span>`);
// Let's add the date above the time
content = content.replace(/<span className="text-lg leading-none mt-0\.5">\{news.time.split\(' '\)\[0\]\}<\/span>/, `<span className="text-lg leading-none mt-0.5">{news.time.split(' ')[0]}</span>\n                        {dateFilter === 'All' && <span className="text-[9px] uppercase tracking-widest mt-1 opacity-50">{news.date}</span>}`);

fs.writeFileSync('components/NewsView.tsx', content);
