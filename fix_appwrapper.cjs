const fs = require('fs');
let content = fs.readFileSync('index.tsx', 'utf8');
content = content.replace(
  /function AppWrapper\(\) \{[\s\S]*?return <App \/>;\s*\}/m,
  `function AppWrapper() {
  usePushNotifications();
  return <App />;
}`
);
fs.writeFileSync('index.tsx', content);
