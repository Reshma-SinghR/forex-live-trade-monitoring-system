(async () => {
  const { initializeApp } = await import('firebase/app');
  const { getFirestore, collection, addDoc } = await import('firebase/firestore/lite');
  const config = require('./firebase-applet-config.json');
  
  const app = initializeApp(config);
  const db = getFirestore(app, config.firestoreDatabaseId);
  
  try {
    await addDoc(collection(db, 'logs'), {
      timestamp: new Date().toISOString(),
      message: 'Testing lite',
      level: 'info'
    });
    console.log("Success with lite");
  } catch (e) {
    console.error("Error with lite:", e);
  }
})();
