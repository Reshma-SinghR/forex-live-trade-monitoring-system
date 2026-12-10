const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const oldScoreLogic = `  let score = 0;
  let reasons: string[] = [];

  // Boolean flags for strict filtering logic
  let hasTrend = false;
  let hasMacro = false;
  let hasSweep = false;
  let hasOBorFVG = false;

  if (higherBias === direction) {
    score += 2.0;
    hasTrend = true;
    reasons.push(\`Trend Alignment (1H/4H \${higherBias.toUpperCase()})\`);
  }
  if (highestBias === direction) {
    score += 2.0;
    hasMacro = true;
    reasons.push(\`Macro Trend Alignment (4H/D1 \${highestBias.toUpperCase()})\`);
  }
  if (zoneOk) {
    score += 1.5;
    reasons.push(\`Premium/Discount POI\`);
  }
  if (sweep.swept) {
    score += 1.5;
    hasSweep = true;
    reasons.push(\`Liquidity Sweep (\${direction === 'bull' ? 'Sell-side' : 'Buy-side'})\`);
  }
  
  // LIT: Check if sweep took out Equal Highs or Equal Lows
  const sweptEQL = sweep.swept && direction === 'bull' && eq.eql && Math.abs(sweep.low! - eq.eqlPrice!) <= tick * 5;
  const sweptEQH = sweep.swept && direction === 'bear' && eq.eqh && Math.abs(sweep.high! - eq.eqhPrice!) <= tick * 5;
  if (sweptEQL || sweptEQH) {
    score += 2.0;
    reasons.push(\`Equal \${sweptEQL ? 'Lows' : 'Highs'} Purge (Inducement Trap)\`);
  }

  const adamEve = detectAdamEve(swingsExec, direction, tick * 5); // Tightened: max 5 pips variance
  if (adamEve) {
    score += 1.5;
    reasons.push(\`Adam & Eve Double \${direction === 'bull' ? 'Bottom' : 'Top'} Pattern\`);
  }

  const isFvgMitigating = fvg && lastPrice >= (Math.min(fvg.top, fvg.bottom) - 3 * tick) && lastPrice <= (Math.max(fvg.top, fvg.bottom) + 3 * tick);
  if (isFvgMitigating) {
    score += 1.5;
    hasOBorFVG = true;
    reasons.push(\`Active FVG Mitigation Zone\`);
  }
  
  const isObMitigating = ob && lastPrice >= (ob.low - 3 * tick) && lastPrice <= (ob.high + 3 * tick);
  if (isObMitigating) {
    score += 1.5;
    hasOBorFVG = true;
    reasons.push(\`Active Order Block (OB) Retest\`);
  }
  if (kill) {
    score += (fvg || ob) ? 2 : 1; // Time-of-Day synergy
    reasons.push(\`Killzone Execution\`);
  }
  if (asianSw && volSpk) {
    score += 2;
    reasons.push(\`Asian Range Sweep + Volume Anomaly\`);
  }
  score = Math.min(score, 10);`;

const newScoreLogic = `  // --- STRICT CONTROLS FOR 9/10 & 10/10 SETUPS ---
  const hasTrend = higherBias === direction;
  const hasMacro = highestBias === direction;
  const hasSweep = sweep.swept;
  const hasPremiumDiscount = zoneOk;
  const isFvgMitigating = fvg && lastPrice >= (Math.min(fvg.top, fvg.bottom) - 3 * tick) && lastPrice <= (Math.max(fvg.top, fvg.bottom) + 3 * tick);
  const isObMitigating = ob && lastPrice >= (ob.low - 3 * tick) && lastPrice <= (ob.high + 3 * tick);
  const hasOBorFVG = isFvgMitigating || isObMitigating;
  const hasKillzone = kill;

  const sweptEQL = sweep.swept && direction === 'bull' && eq.eql && Math.abs(sweep.low! - eq.eqlPrice!) <= tick * 5;
  const sweptEQH = sweep.swept && direction === 'bear' && eq.eqh && Math.abs(sweep.high! - eq.eqhPrice!) <= tick * 5;
  const hasEqualPurge = sweptEQL || sweptEQH;
  
  const hasAdamEve = detectAdamEve(swingsExec, direction, tick * 5);
  const hasAsianSweep = asianSw;
  const hasDeepTrap = hasEqualPurge || hasAdamEve || hasAsianSweep;

  let score = 0;
  let reasons: string[] = [];

  // Check 10/10 strict requirements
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

if (code.includes(oldScoreLogic)) {
  code = code.replace(oldScoreLogic, newScoreLogic);
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log('Replaced scoring logic correctly');
} else {
  console.log('Could not find old score logic');
}
