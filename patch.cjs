const fs = require('fs');
const path = 'index.tsx';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('usePushNotifications')) {
    content = `import { usePushNotifications } from './src/usePushNotifications';\n` + content;
    
    // Create a wrapper component
    const wrapper = `
function AppWrapper() {
  usePushNotifications();
  return <App />;
}
`;
    content = content.replace('const root = ReactDOM.createRoot(rootElement);', wrapper + 'const root = ReactDOM.createRoot(rootElement);');
    content = content.replace('<App />', '<AppWrapper />');
    fs.writeFileSync(path, content);
    console.log("Patched index.tsx");
} else {
    console.log("Already patched.");
}
