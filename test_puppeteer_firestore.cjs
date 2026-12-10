const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000');
  
  await new Promise(r => setTimeout(r, 2000));
  
  const result = await page.evaluate(async () => {
    try {
      const config = {
        "projectId": "gen-lang-client-0166973797",
        "appId": "1:162156055250:web:690da9f33ac0c115067b0b",
        "apiKey": "AIzaSyBfjHee0bRlKUnPwAys-yF7F7BHb42WES8",
        "firestoreDatabaseId": "ai-studio-remixremixremixf-89e00878-be77-4cf0-b758-9e4d71974c70"
      };
      const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/${config.firestoreDatabaseId}/documents/logs?key=${config.apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            timestamp: { stringValue: new Date().toISOString() },
            message: { stringValue: 'Testing from browser' },
            level: { stringValue: 'info' }
          }
        })
      });
      const text = await res.text();
      return { status: res.status, text };
    } catch(e) {
      return { error: e.toString() };
    }
  });
  
  console.log("Browser Result:", result);
  await browser.close();
})();
