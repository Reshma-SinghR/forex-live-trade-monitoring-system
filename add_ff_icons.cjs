const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

const newValuesBlock = `                  {/* Actual/Forecast/Previous Data */}
                  <div className="flex items-center gap-4 md:gap-8 md:pl-6 md:border-l border-white/5 ml-20 md:ml-0 bg-black/20 md:bg-transparent p-3 md:p-0 rounded-xl w-full md:w-auto overflow-x-auto custom-scrollbar">
                    
                    <button className="hidden md:flex p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-indigo-400 transition-colors tooltip-trigger" title="Open Details">
                      <FolderOpen size={16} />
                    </button>

                    {news.actual !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Actual</div>
                        <div className={\`font-mono text-sm md:text-base font-bold \${news.better === true ? 'text-emerald-400' : news.better === false ? 'text-rose-400' : 'text-zinc-300'}\`}>{news.actual || '-'}</div>
                      </div>
                    ) : null}
                    
                    {news.forecast !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0 w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Forecast</div>
                        <div className="font-mono text-sm md:text-base text-zinc-400 font-bold">{news.forecast || '-'}</div>
                      </div>
                    ) : null}

                    {news.previous !== undefined ? (
                      <div className="text-left md:text-right flex-1 md:flex-none border-l border-white/5 pl-4 md:border-none md:pl-0 w-16">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 flex items-center md:justify-end gap-1">Previous</div>
                        <div className="font-mono text-sm md:text-base text-zinc-500">{news.previous || '-'}</div>
                      </div>
                    ) : null}

                    <button className="hidden md:flex p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-indigo-400 transition-colors tooltip-trigger" title="Open Graph">
                      <BarChart4 size={16} />
                    </button>
                  </div>`;

content = content.replace(/\{\/\* Actual\/Forecast\/Previous Data \*\/\}[\s\S]*?(?=<\/motion\.div>)/, newValuesBlock + '\n                ');

fs.writeFileSync('components/NewsView.tsx', content);
