import fs from 'fs';
let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const targetStart = "{/* TAB CONTENT 1: <TC> PHOSPHOR TERMINAL AND LOG BUFFER */}";
const targetEnd = `              )}

              </div>
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               {/* Neural Brain Interpretation */}`;

const replaceStart = `<AnimatePresence mode="wait">
                 <motion.div
                   key={bbgTab}
                   initial={{ opacity: 0, y: 10, scale: 0.99 }}
                   animate={{ opacity: 1, y: 0, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.99, transition: { duration: 0.1 } }}
                   transition={{ duration: 0.3 }}
                 >
              {/* TAB CONTENT 1: <TC> PHOSPHOR TERMINAL AND LOG BUFFER */}`;

const replaceEnd = `              )}
                 </motion.div>
              </AnimatePresence>

              </div>
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               {/* Neural Brain Interpretation */}`;

content = content.replace(targetStart, replaceStart);
content = content.replace(targetEnd, replaceEnd);

fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
