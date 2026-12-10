const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 6000));
  
  const text = await page.evaluate(() => document.body.innerText);
  console.log('Body text:', text.substring(0, 500));
  
  await browser.close();
})();
