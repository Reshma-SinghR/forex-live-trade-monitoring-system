import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function main() {
  const docSnap = await getDoc(doc(db, 'paper_trades', 'mt5_config'));
  if (docSnap.exists()) {
    console.log("Config:", docSnap.data());
  } else {
    console.log("No config found");
  }
  process.exit(0);
}
main();
