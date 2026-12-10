const fs = require('fs');

['components/BottomNav.tsx', 'components/Sidebar.tsx'].forEach(file => {
    let code = fs.readFileSync(file, 'utf-8');
    code = code.replace(/{ id: 'AutoTradeLog', icon: Terminal, label: 'Demo Trade'/g, "{ id: 'SignalGenerator', icon: Terminal, label: 'Signal Generator'");
    code = code.replace(/{ id: 'AutoTradeLog', label: 'Demo Trade'/g, "{ id: 'SignalGenerator', label: 'Signal Generator'");
    fs.writeFileSync(file, code);
});
