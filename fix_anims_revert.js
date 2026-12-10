import fs from 'fs';
let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

content = content.replace(/<AnimatePresence mode="wait">\s*<motion\.div\s*key=\{bbgTab\}\s*initial=\{\{ opacity: 0, y: 10, scale: 0\.99 \}\}\s*animate=\{\{ opacity: 1, y: 0, scale: 1 \}\}\s*exit=\{\{ opacity: 0, scale: 0\.99, transition: \{ duration: 0\.1 \} \}\}\s*transition=\{\{ duration: 0\.3 \}\}\s*>/, "");

content = content.replace(/<\/motion\.div>\s*<\/AnimatePresence>\s*<\/div>\s*<\/motion\.div>\s*<motion\.div className="lg:col-span-4 flex flex-col gap-4" variants=\{\{ hidden: \{ opacity: 0, y: 20 \}, visible: \{ opacity: 1, y: 0 \} \}\}>\s*\{\/\* Neural Brain Interpretation \*\//, `              </div>
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               {/* Neural Brain Interpretation */}`);

fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
