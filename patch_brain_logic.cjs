const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const oldLogic = `  // DIFFERENT LOGIC FOR SCALP VS SWING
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
    else if (hasSweep || hasOBorFVG) {
      score = 6;
      reasons.push(\`Weak Swing Setup (Missing Sweep or OB/FVG)\`);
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
    else if ((hasSweep || hasOBorFVG) && hasKillzone) {
      score = 6;
      reasons.push(\`Weak Scalp Setup (Missing Sweep or OB/FVG but in Killzone)\`);
    }
    else {
      score = 5;
      if (!hasTrend) reasons.push(\`Missing Trend Alignment\`);
      else if (!hasSweep) reasons.push(\`Missing Liquidity Sweep\`);
      else if (!hasOBorFVG) reasons.push(\`Missing Active FVG/OB Mitigation\`);
      else reasons.push(\`Low Probability Scalp\`);
    }
  }`;

const newLogic = `  // STRICT CORE LOGIC AS DEFINED IN AGENTS.md (Unifies Scalp and Swing)
  if (hasTrend && hasMacro && hasSweep && hasPremiumDiscount && hasOBorFVG && hasKillzone && hasDeepTrap) {
    score = 10;
    reasons.push(\`Perfect 10/10 Setup (All Conditions Met)\`);
  } else if (hasTrend && hasSweep && hasOBorFVG && hasPremiumDiscount) {
    score = 9;
    reasons.push(\`Solid 9/10 Setup (Trend, Sweep, Active Mitigation, PD)\`);
  } else {
    score = 5;
    if (!hasTrend) reasons.push(\`Missing Trend Alignment\`);
    else if (!hasSweep) reasons.push(\`Missing Liquidity Sweep\`);
    else if (!hasOBorFVG) reasons.push(\`Missing Active FVG/OB Mitigation\`);
    else if (!hasPremiumDiscount) reasons.push(\`Not in Premium/Discount Zone\`);
    else reasons.push(\`Setup invalid (Score 5)\`);
  }`;

code = code.replace(oldLogic, newLogic);
fs.writeFileSync('lib/adam/brain.ts', code);
console.log('brain patched');
