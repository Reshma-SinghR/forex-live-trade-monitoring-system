import('./dist/server.cjs').then(async (m) => {
  console.log(Object.keys(m));
  if (m.scanScalp) await m.scanScalp();
}).catch(console.error);
