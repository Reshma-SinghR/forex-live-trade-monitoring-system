const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

async function run() {
  const paperSnap = await db.collection('paper_trades').where('type', '==', 'Scalp').get();
  paperSnap.forEach(d => d.ref.delete());

  const tradesSnap = await db.collection('trades').where('type', '==', 'Scalp').get();
  tradesSnap.forEach(d => d.ref.delete());
}
run();
