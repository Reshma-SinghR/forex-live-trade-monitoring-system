import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf-8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function main() {
  try {
    await setDoc(doc(db, 'paper_trades', 'mt5_config'), { 
      token: 'fake-token-test', 
      accountId: 'fake-account-id' 
    });
    console.log("Config saved successfully.");
    const snap = await getDoc(doc(db, 'paper_trades', 'mt5_config'));
    console.log("Read back:", snap.data());
  } catch (e) {
    console.error("Error:", e);
  }
  process.exit(0);
}
main();
