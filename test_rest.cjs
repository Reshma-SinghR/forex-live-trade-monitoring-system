const config = require('./firebase-applet-config.json');

(async () => {
  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/${config.firestoreDatabaseId}/documents/logs?key=${config.apiKey}`;
  
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        timestamp: { stringValue: new Date().toISOString() },
        message: { stringValue: 'Testing REST manually' },
        level: { stringValue: 'info' }
      }
    })
  });
  
  const text = await res.text();
  console.log("Status:", res.status);
  console.log("Response:", text);
})();
