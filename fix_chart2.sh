#!/bin/bash
cat << 'NODE_EOF' > modify_chart2.cjs
const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf8');

// I will look for `const chartData = useMemo(() => {` and delete until its closing `}, [tradeHistory, initialBalance, activeTrades, currentBalance]);` or similar.

code = code.replace(/const chartData = useMemo\(\(\) => \{[\s\S]*?\}, \[tradeHistory, initialBalance.*?\]\);/g, '');

fs.writeFileSync('components/PropFirmView.tsx', code);
NODE_EOF
node modify_chart2.cjs
