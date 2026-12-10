const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(/async function logSystemEvent\(message: string, level: string = 'info'\) \{[\s\S]*?\}\n\}/m,
`async function logSystemEvent(message: string, level: string = 'info') {
    return; // Disabled due to permissions
}`);

content = content.replace(/async function logToFirebase\(data: any\) \{[\s\S]*?\}\n\}/m,
`async function logToFirebase(data: any) {
    return; // Disabled due to permissions
}`);

content = content.replace(/async function isCooldownActive\(pair: string, type: string, cooldownMs: number\): Promise<boolean> \{[\s\S]*?return false;\n\}/m,
`async function isCooldownActive(pair: string, type: string, cooldownMs: number): Promise<boolean> {
  const cacheKey = \`\${type}_\${pair}\`;
  const now = Date.now();
  if (lastSentAlerts.has(cacheKey)) {
    const lastTime = lastSentAlerts.get(cacheKey)!;
    if (now - lastTime < cooldownMs) {
      return true;
    }
  }
  return false;
}`);

fs.writeFileSync('server/auto-trade.ts', content);
