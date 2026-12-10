const config = require('./firebase-applet-config.json');

(async () => {
  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/${config.firestoreDatabaseId}/documents/logs?key=${config.apiKey}`;
  
  const res = await fetch(url, {
    method: 'GET'
  });
  
  const text = await res.text();
  console.log("Status:", res.status);
  console.log("Response:", text.substring(0, 300));
})();
