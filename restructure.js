import fs from 'fs';

let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf-8');

function extractBlock(startMarker, nextMarker) {
    let startIdx = content.indexOf(startMarker);
    if (startIdx === -1) throw new Error("Could not find start: " + startMarker);
    
    let endIdx;
    if (nextMarker) {
        endIdx = content.indexOf(nextMarker, startIdx);
        if (endIdx === -1) throw new Error("Could not find next: " + nextMarker);
    } else {
        endIdx = content.length;
    }
    
    return content.substring(startIdx, endIdx);
}

// 1. Chart
let chart = extractBlock("{/* Live Visualizer - Elevated Interactive TradingView Workstation */}", "{/* S&R Alignment Table */}");
// 2. Scorecard (Note: it starts with `{assessment ? ( <div className="bg-gradient`)
let scorecard = extractBlock("{/* HIGH CONFLUENCE AI STRATEGIC HERO SCORECARD */}", "<div className=\"grid grid-cols-1 lg:grid-cols-12 gap-4\">");
// 3. DOM / Orderbook
let dom = extractBlock("{/* Level 2 orderbook depth of market (DOM) */}", "</div>\n\n          {/* Right Column");
// Clean up DOM's extra `</div>` which belonged to the Left Column wrapper
let obUnwrap = dom.lastIndexOf("</div>");
dom = dom.substring(0, obUnwrap).trim() + "\n";

// 4. Bloomberg Terminal
// From `<div className="bg-[` up to `{/* Neural Brain Interpretation */}`
let bbgStart = content.lastIndexOf('<div', content.indexOf("{/* BLOOMBERG TERMINAL CORE MODES [LIVE] */}"));
let bbg = content.substring(bbgStart, content.indexOf("{/* Neural Brain Interpretation */}"));

// 5. Neural Brain
let neural = extractBlock("{/* Neural Brain Interpretation */}", "{/* Console Log Terminal */}");

// 6. Order Flow (Wait.. Order flow is inside right col? No, SnR Alignment Table is above DOM)
let snr = extractBlock("{/* S&R Alignment Table */}", "{/* Level 2 orderbook depth of market (DOM) */}");

// 7. Premium Tracker
let premium = extractBlock("{/* Live Price stats */}", "{/* LIVE LOWER TIMEFRAME SCALPING MATRIX");

// 8. Scalping
let scalping = extractBlock("{/* LIVE LOWER TIMEFRAME SCALPING MATRIX", "{/* DYNAMIC RISK SIZE & DRAWDOWN");

// 9. Risk Size
let risk = content.substring(content.indexOf("{/* DYNAMIC RISK SIZE & DRAWDOWN"), bbgStart);

// 10. Console
let consoleLog = extractBlock("{/* Console Log Terminal */}", "</div>\n        </div>\n      )}\n\n      {/* API Integrations Hub Tab */}");
let consoleUnwrap = consoleLog.lastIndexOf("</div>");
let consoleUnwrap2 = consoleLog.lastIndexOf("</div>", consoleUnwrap - 1);
consoleLog = consoleLog.substring(0, consoleUnwrap2).trim() + "\n";

console.log("Extraction complete.");
console.log("Chart length:", chart.length);
console.log("Scorecard length:", scorecard.length);
console.log("DOM length:", dom.length);
console.log("BBG length:", bbg.length);
console.log("Neural length:", neural.length);
console.log("SnR length:", snr.length);
console.log("Premium length:", premium.length);
console.log("Scalping length:", scalping.length);
console.log("Risk length:", risk.length);
console.log("Console length:", consoleLog.length);

// Generate new layout
const newLayout = `
      {/* Main Tabs Layout */}
      {activeTab === 'visualizer' && (
        <motion.div 
          initial="hidden" 
          animate="visible" 
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
          className="flex flex-col gap-4"
        >
          {/* ROW 1: AI Scorecard (Most Important Conclusion) */}
          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
            ${scorecard}
          </motion.div>

          {/* ROW 2: Tradingview Chart & Bloomberg Terminal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <motion.div className="lg:col-span-8 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${chart}
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${bbg}
            </motion.div>
          </div>

          {/* ROW 3: DOM Orderbook & Neural Brain */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <motion.div className="lg:col-span-8 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${dom}
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${neural}
               ${premium}
            </motion.div>
          </div>

          {/* ROW 4: SnR Table & Additional Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <motion.div className="lg:col-span-8 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${snr}
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${scalping}
            </motion.div>
          </div>

          {/* ROW 5: Risk Control & Console Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <motion.div className="lg:col-span-8 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${consoleLog}
            </motion.div>
            <motion.div className="lg:col-span-4 flex flex-col gap-4" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
               ${risk}
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* API Integrations Hub Tab */}`;

// Notice I added `{/* API Integrations Hub Tab */}` at the end because my split target is the exact comment.
let targetVisualizerStart = content.indexOf("{/* Main Tabs Layout */}");
let targetVisualizerEnd = content.indexOf("{/* API Integrations Hub Tab */}"); // plus its length if I want to skip it, but I'll replace it and put it back.

const finalContent = content.substring(0, targetVisualizerStart) + newLayout + content.substring(targetVisualizerEnd + "{/* API Integrations Hub Tab */}".length);

fs.writeFileSync('components/StageTwoNeuralView.tsx', finalContent, 'utf-8');
console.log("Wrote StageTwoNeuralView.tsx");

