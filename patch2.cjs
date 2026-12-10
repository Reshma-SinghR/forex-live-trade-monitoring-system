const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Patch scanMarkets
content = content.replace(/export async function scanMarkets\(\) \{[\s\S]*?await scanSwing\(\);\n\}/m,
`export async function scanMarkets() {
    await scanSwing();
}`);

// Patch Firebase loggers to suppress errors
content = content.replace(/async function logSystemEvent\(message: string, level: string = 'info'\) \{[\s\S]*?\}\n\}/m,
`async function logSystemEvent(message: string, level: string = 'info') {
    try {
        const { db } = await import('../lib/firebase');
        const { collection, addDoc } = await import('firebase/firestore');
        await addDoc(collection(db, 'logs'), {
            timestamp: new Date().toISOString(),
            message,
            level
        });
    } catch (e) {
        // Silenced to prevent console spam due to Firebase permissions
    }
}`);

content = content.replace(/async function logToFirebase\(data: any\) \{[\s\S]*?\}\n\}/m,
`async function logToFirebase(data: any) {
    try {
        const { db } = await import('../lib/firebase');
        const { collection, addDoc } = await import('firebase/firestore');
        await addDoc(collection(db, 'signals'), {
            ...data,
            timestamp: new Date().toISOString()
        });
    } catch (e) {
        // Silenced to prevent console spam due to Firebase permissions
    }
}`);

fs.writeFileSync('server/auto-trade.ts', content);
