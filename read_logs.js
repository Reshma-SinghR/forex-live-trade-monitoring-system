import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function readLogs() {
  const q = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(10));
  const snapshot = await getDocs(q);
  snapshot.forEach(doc => {
    console.log(doc.data().timestamp, doc.data().message);
  });
  console.log('--- Trades ---');
  const tq = query(collection(db, 'trades'), orderBy('createdAt', 'desc'), limit(5));
  const ts = await getDocs(tq);
  ts.forEach(doc => console.log(doc.data()));
  process.exit(0);
}
readLogs();
