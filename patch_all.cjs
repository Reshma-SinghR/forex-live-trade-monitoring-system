const fs = require('fs');

// Patch auto-trade.ts
let autoTrade = fs.readFileSync('server/auto-trade.ts', 'utf8');
autoTrade = autoTrade.replace(
  'const scalpResult = analyze(pair, scalpExec, scalpHigher, scalpHighest);',
  'const scalpResult = analyze(pair, scalpExec, scalpHigher, scalpHighest, \'scalp\');'
);
autoTrade = autoTrade.replace(
  'const swingResult = analyze(pair, swingExec, swingHigher, swingHighest);',
  'const swingResult = analyze(pair, swingExec, swingHigher, swingHighest, \'swing\');'
);
fs.writeFileSync('server/auto-trade.ts', autoTrade);
console.log('auto-trade.ts patched');

// Patch brain.ts
let brain = fs.readFileSync('lib/adam/brain.ts', 'utf8');
brain = brain.replace(
  'candlesHighest?: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>',
  'candlesHighest?: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,\n  tradeType: \'scalp\' | \'swing\' = \'scalp\''
);

const oldLogic = `  // Check 10/10 strict requirements
  if (hasTrend && hasMacro && hasSweep && hasPremiumDiscount && hasOBorFVG && hasKillzone && hasDeepTrap) {
    score = 10;
    reasons.push(\`Perfect Confluence (Trend, Macro, Sweep, OB/FVG, Killzone, Deep Trap)\`);
  } 
  // Check 9/10 strict requirements
  else if (hasTrend && hasSweep && hasPremiumDiscount && hasOBorFVG) {
    score = 9;
    if (hasMacro) reasons.push(\`Strong Setup (Trend, Macro, Sweep, OB/FVG, PD Zone)\`);
    else if (hasKillzone) reasons.push(\`Strong Setup (Trend, Sweep, OB/FVG, PD Zone, Killzone)\`);
    else reasons.push(\`Strong Setup (Trend, Sweep, OB/FVG, PD Zone)\`);
  } 
  // Not Actionable
  else {
    score = 5;
    if (!hasTrend) reasons.push(\`Missing Trend Alignment\`);
    else if (!hasSweep) reasons.push(\`Missing Liquidity Sweep\`);
    else if (!hasPremiumDiscount) reasons.push(\`Outside Premium/Discount Zone\`);
    else if (!hasOBorFVG) reasons.push(\`Missing Active FVG/OB Mitigation\`);
    else reasons.push(\`Low Probability (Missing Core Confluences)\`);
  }`;

const newLogic = `  // DIFFERENT LOGIC FOR SCALP VS SWING
  if (tradeType === 'swing') {
    // For swing trades, Killzone is much less important, but Macro trend is vital.
    if (hasTrend && hasMacro && hasSweep && hasPremiumDiscount && hasOBorFVG && hasDeepTrap) {
      score = 10;
      reasons.push(\`Perfect Swing (Macro & Trend Aligned, Sweep, OB/FVG, Deep Trap)\`);
    }
    else if (hasTrend && hasMacro && hasSweep && hasOBorFVG) {
      score = 9;
      reasons.push(\`Strong Swing (Macro & Trend Aligned, Sweep, OB/FVG)\`);
    }
    else if (hasTrend && hasSweep && hasOBorFVG) {
      score = 8;
      reasons.push(\`Good Swing Setup (Trend, Sweep, OB/FVG) - Missing Macro\`);
    }
    else if (hasSweep && hasOBorFVG) {
      score = 7;
      reasons.push(\`Counter-Trend Swing Setup (Sweep, OB/FVG)\`);
    }
    else {
      score = 5;
      if (!hasTrend && !hasMacro) reasons.push(\`Missing Trend Alignment\`);
      else if (!hasSweep) reasons.push(\`Missing Liquidity Sweep\`);
      else if (!hasOBorFVG) reasons.push(\`Missing Active FVG/OB Mitigation\`);
      else reasons.push(\`Low Probability Swing\`);
    }
  } else {
    // Scalp Logic
    if (hasTrend && hasMacro && hasSweep && hasPremiumDiscount && hasOBorFVG && hasKillzone && hasDeepTrap) {
      score = 10;
      reasons.push(\`Perfect Scalp (Trend, Macro, Sweep, OB/FVG, Killzone, Deep Trap)\`);
    } 
    else if (hasTrend && hasSweep && hasPremiumDiscount && hasOBorFVG && hasKillzone) {
      score = 9;
      reasons.push(\`Strong Scalp (Trend, Sweep, OB/FVG, PD Zone, Killzone)\`);
    } 
    else if (hasTrend && hasSweep && hasOBorFVG) {
      score = 8;
      reasons.push(\`Good Scalp Setup (Trend, Sweep, OB/FVG) - Missing Killzone/PD\`);
    }
    else if (hasSweep && hasOBorFVG && hasKillzone) {
      score = 7;
      reasons.push(\`Counter-Trend Scalp Setup (Sweep, OB/FVG, Killzone)\`);
    }
    else {
      score = 5;
      if (!hasTrend) reasons.push(\`Missing Trend Alignment\`);
      else if (!hasSweep) reasons.push(\`Missing Liquidity Sweep\`);
      else if (!hasOBorFVG) reasons.push(\`Missing Active FVG/OB Mitigation\`);
      else reasons.push(\`Low Probability Scalp\`);
    }
  }`;

if (brain.includes(oldLogic)) {
  brain = brain.replace(oldLogic, newLogic);
  fs.writeFileSync('lib/adam/brain.ts', brain);
  console.log('brain.ts patched');
} else {
  console.log('COULD NOT FIND OLD LOGIC IN BRAIN.TS');
}
