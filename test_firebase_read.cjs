(async () => {
  const { initializeApp } = await import('firebase/app');
  const { getFirestore, collection, getDocs, initializeFirestore } = await import('firebase/firestore');
  const config = require('./firebase-applet-config.json');
  
  const app = initializeApp(config);
  const db = initializeFirestore(app, {
    experimentalForceLongPolling: true
  }, config.firestoreDatabaseId);
  
  try {
    const qs = await getDocs(collection(db, 'logs'));
    console.log("Success reading", qs.size);
    process.exit(0);
  } catch(e) {
    console.error("Error reading:", e);
    process.exit(1);
  }
})();
