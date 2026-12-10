const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const kz = `export function isKillzone(utcStr: string | number | Date) {
  const date = new Date(utcStr);
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return CONFIG.KILLZONES_IST.some(k => mins >= timeToMins(k.start) && mins <= timeToMins(k.end));
}

export function calculateATR`;

code = code.replace(/export function calculateATR/, kz);
fs.writeFileSync('lib/adam/brain.ts', code);
