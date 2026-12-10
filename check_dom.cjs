const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 6000));
  
  // Dump everything inside main
  const mainHtml = await page.evaluate(() => document.querySelector('main').innerHTML);
  const fs = require('fs');
  fs.writeFileSync('main_html.txt', mainHtml);
  
  await browser.close();
})();
