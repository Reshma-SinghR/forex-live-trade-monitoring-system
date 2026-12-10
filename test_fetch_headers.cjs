const http = require('http');
const server = http.createServer((req, res) => {
  console.log(req.headers);
  res.writeHead(200);
  res.end('ok');
});
server.listen(8080, async () => {
  const { getFirestore, collection, addDoc } = await import('firebase/firestore/lite');
  const { initializeApp } = await import('firebase/app');
  
  const app = initializeApp({
    projectId: 'test-project',
    apiKey: 'fake-api-key'
  });
  
  // We can't easily mock the URL inside firestore lite, so we'll just test native fetch
  await fetch('http://localhost:8080');
  server.close();
});
