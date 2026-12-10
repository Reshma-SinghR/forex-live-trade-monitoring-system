const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 6000));
  
  const rootHtml = await page.evaluate(() => {
    return document.body.innerHTML;
  });
  const fs = require('fs');
  fs.writeFileSync('full_html.txt', rootHtml);
  console.log('Saved full HTML to full_html.txt');
  
  await browser.close();
})();
