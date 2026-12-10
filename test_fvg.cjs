const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const regex = /const isFvgMitigating = [^\n]+\n  const isObMitigating = [^\n]+/;

const replacement = `  const lastCandle = candlesExec.length > 0 ? candlesExec[candlesExec.length - 1] : {mid:{h:0, l:0}};
  const prevCandle = candlesExec.length > 1 ? candlesExec[candlesExec.length - 2] : lastCandle;
  
  let isFvgMitigating = false;
  let isObMitigating = false;
  
  if (direction === 'bull') {
    const recentLow = Math.min(lastCandle.mid.l, prevCandle.mid.l);
    isFvgMitigating = fvg ? (recentLow <= Math.max(fvg.top, fvg.bottom) + (3 * tick) && lastPrice >= Math.min(fvg.top, fvg.bottom) - (3 * tick)) : false;
    isObMitigating = ob ? (recentLow <= ob.high + (3 * tick) && lastPrice >= ob.low - (3 * tick)) : false;
  } else {
    const recentHigh = Math.max(lastCandle.mid.h, prevCandle.mid.h);
    isFvgMitigating = fvg ? (recentHigh >= Math.min(fvg.top, fvg.bottom) - (3 * tick) && lastPrice <= Math.max(fvg.top, fvg.bottom) + (3 * tick)) : false;
    isObMitigating = ob ? (recentHigh >= ob.low - (3 * tick) && lastPrice <= ob.high + (3 * tick)) : false;
  }`;

if(code.match(regex)) {
  code = code.replace(regex, replacement);
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log('Mitigation logic improved!');
} else {
  console.log('Regex failed to match');
}
