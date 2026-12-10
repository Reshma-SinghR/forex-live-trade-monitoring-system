const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const oldLogic = `  let isDiamond = false;
  if (
    higherBias === direction &&
    highestBias === direction &&
    sweep.swept &&
    (sweptEQL || sweptEQH || asianSw) &&
    volSpk &&
    (isFvgMitigating || isObMitigating)
  ) {
    isDiamond = true;
    score = 11; // Special score for Diamond setups
  }

  return {
    pair,
    direction,
    score,
    entry: Math.round(entry * 100000) / 100000,
    sl: Math.round(sl * 100000) / 100000,
    tp1: Math.round(tp1 * 100000) / 100000,
    tp2: Math.round(tp2 * 100000) / 100000,
    time: candlesExec[candlesExec.length - 1].time,
    reason: reasons.length > 0 ? reasons.join(', ') : 'Adam Core Analysis',
    isDiamond,
    // STRICT FILTERING LOGIC - CENTRALIZED HERE
    isActionable: (() => {
      // STRICT FILTERING LOGIC
      // Both 9 and 10 score setups must have a Liquidity Sweep AND an active OB/FVG
      const isSure10 = score >= 10 && hasMacro && hasSweep && hasOBorFVG;
      const isStrong9 = score >= 9 && hasTrend && hasSweep && hasOBorFVG;
      
      return isDiamond || isSure10 || isStrong9;
    })()
  };`;

const newLogic = `  let isDiamond = false;
  if (
    hasTrend &&
    hasMacro &&
    hasSweep &&
    hasDeepTrap &&
    hasVolumeSpike &&
    hasOBorFVG
  ) {
    isDiamond = true;
    score = 11; // Special score for Diamond setups
    reasons.push('Diamond Execution (Flawless Setup)');
  }

  return {
    pair,
    direction,
    score,
    entry: Math.round(entry * 100000) / 100000,
    sl: Math.round(sl * 100000) / 100000,
    tp1: Math.round(tp1 * 100000) / 100000,
    tp2: Math.round(tp2 * 100000) / 100000,
    time: candlesExec[candlesExec.length - 1].time,
    reason: reasons.length > 0 ? reasons.join(', ') : 'Adam Core Analysis',
    isDiamond,
    // STRICT FILTERING LOGIC - CENTRALIZED HERE
    isActionable: score >= 9 || isDiamond
  };`;

if (code.includes(oldLogic)) {
  code = code.replace(oldLogic, newLogic);
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log("Success");
} else {
  console.log("Failed to match old logic");
}
