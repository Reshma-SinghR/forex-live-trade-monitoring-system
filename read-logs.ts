import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function main() {
  const q = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(10));
  const snap = await getDocs(q);
  snap.forEach(doc => {
    console.log(doc.data().timestamp, doc.data().level, doc.data().message);
  });
  process.exit(0);
}
main();
