const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

// Update MOCK_NEWS to have 'actual'
content = content.replace(/const MOCK_NEWS: NewsEvent\[\] = \[.*?\];/s, `const MOCK_NEWS = [
  { title: 'Core CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '0.4%', forecast: '0.3%', previous: '0.4%', better: false },
  { title: 'CPI m/m', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '0.4%', forecast: '0.4%', previous: '0.4%', better: null },
  { title: 'BOJ Press Conference', impact: 'High', date: 'Tue', time: 'Tentative', currency: 'JPY' },
  { title: 'Unemployment Claims', impact: 'Medium', date: 'Wed', time: '07:00 PM', currency: 'USD', actual: '', forecast: '215K', previous: '211K' },
  { title: 'ECB Press Conference', impact: 'High', date: 'Thu', time: '07:15 PM', currency: 'EUR' },
  { title: 'Main Refinancing Rate', impact: 'High', date: 'Thu', time: '06:45 PM', currency: 'EUR', actual: '', forecast: '4.50%', previous: '4.50%' },
  { title: 'Retail Sales m/m', impact: 'Medium', date: 'Fri', time: '12:30 PM', currency: 'GBP', actual: '', forecast: '0.3%', previous: '0.0%' },
  { title: 'Building Permits', impact: 'Low', date: 'Fri', time: '07:00 PM', currency: 'USD', actual: '', forecast: '1.51M', previous: '1.49M' },
  { title: 'Non-Farm Employment Change', impact: 'High', date: 'Mon', time: '07:00 PM', currency: 'USD', actual: '', forecast: '180K', previous: '275K' },
  { title: 'Unemployment Rate', impact: 'High', date: 'Tue', time: '07:00 PM', currency: 'USD', actual: '', forecast: '3.9%', previous: '3.9%' },
  { title: 'RBA Cash Rate', impact: 'Medium', date: 'Wed', time: '10:00 AM', currency: 'AUD', actual: '', forecast: '4.35%', previous: '4.35%' },
  { title: 'BOC Rate Decision', impact: 'High', date: 'Thu', time: '08:30 PM', currency: 'CAD', actual: '', forecast: '5.00%', previous: '5.00%' },
  { title: 'SNB Rate Decision', impact: 'Medium', date: 'Fri', time: '02:00 PM', currency: 'CHF', actual: '', forecast: '1.50%', previous: '1.75%' },
  { title: 'RBNZ Rate Decision', impact: 'High', date: 'Mon', time: '07:30 AM', currency: 'NZD', actual: '', forecast: '5.50%', previous: '5.50%' },
];`);

// Replace the UI part for Forecast/Previous
const newValuesBlock = `                  {/* Actual/Forecast/Previous Data */}
                  <div className="flex items-center gap-4 md:gap-8 md:pl-6 md:border-l border-white/5 ml-20 md:ml-0 bg-black/20 md:bg-transparent p-3 md:p-0 rounded-xl w-full md:w-auto overflow-x-auto custom-scrollbar">
                    {news.actual !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1"><Zap size={10}/> Actual</div>
                        <div className={\`font-mono text-sm md:text-base font-bold \${news.better === true ? 'text-emerald-400' : news.better === false ? 'text-rose-400' : 'text-zinc-300'}\`}>{news.actual || '-'}</div>
                      </div>
                    ) : null}
                    
                    {news.forecast !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1"><Hash size={10}/> Forecast</div>
                        <div className="font-mono text-sm md:text-base text-zinc-400 font-bold">{news.forecast || '-'}</div>
                      </div>
                    ) : null}

                    {news.previous !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1"><Activity size={10}/> Previous</div>
                        <div className="font-mono text-sm md:text-base text-zinc-500">{news.previous || '-'}</div>
                      </div>
                    ) : null}
                  </div>`;

// Replace the old Forecast/Previous block
content = content.replace(/\{\/\* Forecast\/Previous Data \*\/\}[\s\S]*?(?=<\/motion\.div>)/, newValuesBlock + '\n                ');

fs.writeFileSync('components/NewsView.tsx', content);
