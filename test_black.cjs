const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 4000));
  await page.screenshot({ path: 'test_screenshot.png' });
  const html = await page.evaluate(() => document.body.innerHTML);
  console.log("BODY length:", html.length);
  await browser.close();
})();
