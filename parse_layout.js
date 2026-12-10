import fs from 'fs';
const content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf-8');

function getBlock(startComment) {
    return content.indexOf(startComment);
}

console.log("Scorecard index:", getBlock("{/* HIGH CONFLUENCE AI STRATEGIC"));
console.log("Grid Start:", getBlock("<div className=\"grid grid-cols-1 lg:grid-cols-12 gap-4\">"));
console.log("Chart start:", getBlock("{/* Live Visualizer - Elevated Interactive TradingView Workstation */}"));
console.log("SnR Table start:", getBlock("{/* S&R Alignment Table */}"));
console.log("Orderbook start:", getBlock("{/* Level 2 orderbook depth of market (DOM) */}"));
console.log("Right Col Start:", getBlock("{/* Right Column - Scanner Status / Analysis Summary */}"));
console.log("Live Price stats start:", getBlock("{/* Live Price stats */}"));
console.log("Scalping start:", getBlock("{/* LIVE LOWER TIMEFRAME SCALPING MATRIX"));
console.log("Risk start:", getBlock("{/* DYNAMIC RISK SIZE & DRAWDOWN "));
console.log("Terminal block start:", getBlock("<div className=\"bg-[#050608]"));
console.log("Neural start:", getBlock("{/* Neural Brain Interpretation */}"));
console.log("Console Log start:", getBlock("{/* Console Log Terminal */}"));
console.log("End of Visualizer:", getBlock("{/* API Integrations Hub Tab */}"));
