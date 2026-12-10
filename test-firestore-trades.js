import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();

async function run() {
  const snapshot = await db.collection('trades').get();
  snapshot.forEach(doc => {
    console.log(doc.id, doc.data().pnl, doc.data().balanceAfter, doc.data().type);
  });
}
run();
