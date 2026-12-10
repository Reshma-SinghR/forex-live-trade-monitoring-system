const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

const logFn = `async function logSystemEvent(message: string, level: string = 'info') {
    try {
        const { db } = await import('../lib/firebase');
        const { collection, addDoc } = await import('firebase/firestore');
        await addDoc(collection(db, 'logs'), {
            timestamp: new Date().toISOString(),
            message,
            level
        });
    } catch (e) {
        console.error("System log error:", e);
    }
}

async function logToFirebase(data: any) {`;

code = code.replace(/async function logToFirebase\(data: any\) \{/, logFn);

code = code.replace(/console\.log\("Running Scalp market scan\.\.\."\);/, 'console.log("Running Scalp market scan...");\n  await logSystemEvent("Running Scalp market scan...", "info");');
code = code.replace(/console\.log\("Running Swing market scan\.\.\."\);/, 'console.log("Running Swing market scan...");\n  await logSystemEvent("Running Swing market scan...", "info");');

code = code.replace(/console\.log\("Outside NY session\. Skipping Scalp scan\."\);/, 'console.log("Outside NY session. Skipping Scalp scan.");\n    await logSystemEvent("Outside NY session. Skipping Scalp scan.", "warn");');
code = code.replace(/console\.log\("Outside NY session\. Skipping Swing scan\."\);/, 'console.log("Outside NY session. Skipping Swing scan.");\n    await logSystemEvent("Outside NY session. Skipping Swing scan.", "warn");');

// We also want to log what pair is being scanned
// Let's modify the for loops
code = code.replace(/for \(const pair of PAIRS\) \{/g, 'for (const pair of PAIRS) {\n      await logSystemEvent(`Scanning ${pair}...`, "info");');

fs.writeFileSync('server/auto-trade.ts', code);
