const config = require('./firebase-applet-config.json');

(async () => {
  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/${config.firestoreDatabaseId}/documents/logs?key=${config.apiKey}`;
  
  const res = await fetch(url, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Origin': 'https://ais-dev-6nccwzq7i3l36myr2csosn-50822339379.asia-east1.run.app',
      'Referer': 'https://ais-dev-6nccwzq7i3l36myr2csosn-50822339379.asia-east1.run.app/'
    },
    body: JSON.stringify({
      fields: {
        timestamp: { stringValue: new Date().toISOString() },
        message: { stringValue: 'Testing REST with Origin' },
        level: { stringValue: 'info' }
      }
    })
  });
  
  const text = await res.text();
  console.log("Status:", res.status);
  console.log("Response:", text);
})();
