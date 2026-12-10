// Just to make sure brain.ts can be loaded
try {
  require('./dist/server.cjs');
  console.log("Server loaded successfully");
} catch(e) {
  console.error("Failed to load server", e);
}
