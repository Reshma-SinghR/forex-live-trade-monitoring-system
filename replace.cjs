const fs = require('fs');
let lines = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8').split('\n');

let start = -1;
let end = -1;
for (let i=0; i<lines.length; i++) {
   if (lines[i].includes('const runAnalysisDirect = async (pair: string) => {')) start = i;
   if (lines[i].includes('addLog(`SUCCESS: Stage 2 S&R neural alignments successfully synchronized.`);')) {
       end = i + 2; 
       if (lines[i+1].includes('setLoading(false);')) {
           end = i + 3;
       }
   }
}

let newCode = [
"  const runAnalysisDirect = async (pair: string) => {",
"    if (loading) return;",
"    setLoading(true);",
"    setHasStartedScan(true);",
"    setLogs([]);",
"    const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);",
"    addLog(`INIT: Brain swap starting...`);",
"    try {",
"        const res = await fetch('https://openrouter.ai/v1/chat/completions', {",
"            method: 'POST',",
"            headers: {",
"                'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY || ''}`,",
"                'Content-Type': 'application/json'",
"            },",
"            body: JSON.stringify({",
"                model: 'deepseek/deepseek-r1:free',",
"                messages: [{ role: 'user', content: \"Return exactly this phrase: 'New DeepSeek Brain Connected. Ready for Protocol Implementation.'\" }]",
"            })",
"        });",
"        const data = await res.json();",
"        const responseText = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : 'Error connecting to DeepSeek';",
"        setAssessment({",
"          pair,",
"          currentPrice: 0,",
"          lastScannedAt: new Date().toLocaleTimeString(),",
"          levels: [],",
"          interpretation: responseText,",
"          bias: \"NEUTRAL\",",
"          entryPrice: 0,",
"          stopLoss: 0,",
"          takeProfit1: 0,",
"          takeProfit2: 0,",
"          confluenceScore: 0,",
"          signalsChecked: [],",
"          orderType: 'PENDING',",
"          actionInstruction: responseText,",
"          scalpingData: {",
"            probability: 0,",
"            trend: 'NEUTRAL',",
"            recommendation: \"\",",
"            timeframes: [],",
"            entryPrice: null,",
"            stopLoss: null,",
"            takeProfit: null,",
"            confluence: \"\"",
"          }",
"        });",
"        addLog(`SUCCESS: Stage 2 S&R neural alignments successfully synchronized.`);",
"    } catch(e) {",
"        addLog(`ERROR: ${e}`);",
"    }",
"    setLoading(false);",
"  };"
];

if (start !== -1 && end !== -1) {
    let replaced = lines.slice(0, start);
    replaced = replaced.concat(newCode);
    replaced = replaced.concat(lines.slice(end));
    fs.writeFileSync('components/StageTwoNeuralView.tsx', replaced.join('\n'));
    console.log("REPLACED runAnalysisDirect");
} else {
    console.log("Not found.");
}
