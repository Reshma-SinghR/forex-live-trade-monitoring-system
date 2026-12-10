const fs = require('fs');
const path = 'components/DashboardView.tsx';
let content = fs.readFileSync(path, 'utf8');

const startTarget = `{/* Dark Pool Tracker */}`;
const endTarget = `{/* Auto-Trade Radar */}`;

if (content.includes(startTarget) && content.includes(endTarget)) {
    const startIdx = content.indexOf(startTarget);
    const endIdx = content.indexOf(endTarget);
    
    const newContent = content.substring(0, startIdx) + 
                       `{/* CUSTOM USER WIDGETS GO HERE */}\n                    ` + 
                       content.substring(endIdx);
                       
    fs.writeFileSync(path, newContent);
    console.log("Success removing Quant Analytics block from DashboardView");
} else {
    console.log("Target not found");
}
