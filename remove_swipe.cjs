const fs = require('fs');
const path = 'App.tsx';
let content = fs.readFileSync(path, 'utf8');

// Remove useDrag import
content = content.replace(/import \{ useDrag \} from '@use-gesture\/react';\n?/g, '');

// Remove bindSwipe block
const swipeBlockStart = content.indexOf('  // Swipe Gestures for Mobile Navigation');
if (swipeBlockStart !== -1) {
    const renderTarget = '  const renderView = () => {';
    const renderStart = content.indexOf(renderTarget);
    if (renderStart !== -1) {
        content = content.substring(0, swipeBlockStart) + content.substring(renderStart);
    }
}

// Remove {...bindSwipe()} from div
content = content.replace(/<div \{\.\.\.bindSwipe\(\)\} className=/g, '<div className=');

fs.writeFileSync(path, content);
console.log("Removed bindSwipe");
