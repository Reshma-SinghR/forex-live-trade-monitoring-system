const https = require('https');
async function test() {
  const token = '7928b5c8650d7d42d1a0345db8cec5e7-43694b011a06fca36b0db34b33946690';
  const accountId = '101-001-39527630-001';
  const url = `https://stream-fxpractice.oanda.com/v3/accounts/${accountId}/pricing/stream?instruments=EUR_USD,XAU_USD`;
  const req = https.get(url, { headers: { Authorization: `Bearer ${token}` } }, (res) => {
    res.on('data', (chunk) => {
      console.log('chunk:', chunk.toString());
      req.destroy();
    });
  });
}
test();
