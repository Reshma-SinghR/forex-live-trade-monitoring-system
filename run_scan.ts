import { scanScalp, scanSwing } from './server/auto-trade';
async function run() {
  await scanScalp();
  await scanSwing();
  process.exit(0);
}
run();
