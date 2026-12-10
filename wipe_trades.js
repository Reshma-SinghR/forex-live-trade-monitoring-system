import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

const app = initializeApp({
  projectId: "ai-studio-remixremixremixf-89e00878-be77-4cf0-b758-9e4d71974c70",
});
const db = getFirestore(app);

async function wipe() {
  const paperSnaps = await getDocs(collection(db, "paper_trades"));
  for (const snap of paperSnaps.docs) {
    await deleteDoc(doc(db, "paper_trades", snap.id));
  }
  
  const tradesSnaps = await getDocs(collection(db, "trades"));
  for (const snap of tradesSnaps.docs) {
    await deleteDoc(doc(db, "trades", snap.id));
  }
  console.log("Wiped all trades");
}

wipe();
