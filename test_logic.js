import fs from 'fs';

async function run() {
  const code = fs.readFileSync('server/auto-trade.ts', 'utf8');
  console.log(code.substring(100, 500));
}
run();
