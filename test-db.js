import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { readFileSync } from 'fs';

const config = JSON.parse(readFileSync('firebase-applet-config.json', 'utf8'));
const app = initializeApp(config.firebase);
const db = getFirestore(app);

async function check() {
  console.log("Checking signals...");
  const q = query(collection(db, 'signals'), orderBy('timestamp', 'desc'), limit(5));
  const snap = await getDocs(q);
  snap.docs.forEach(d => console.log(d.id, d.data().type, d.data().pair, d.data().score, d.data().timestamp));
  
  console.log("Checking paper_trades...");
  const q2 = query(collection(db, 'paper_trades'), orderBy('timestamp', 'desc'), limit(5));
  const snap2 = await getDocs(q2);
  snap2.docs.forEach(d => console.log(d.id, d.data().type, d.data().pair, d.data().status, d.data().timestamp));
  process.exit(0);
}
check();
