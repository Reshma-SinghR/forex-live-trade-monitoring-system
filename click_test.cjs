const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER CONSOLE ERROR:', msg.text());
    }
  });
  page.on('pageerror', error => {
    console.log('BROWSER PAGE ERROR:', error.message);
  });
  
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 2000));
  
  // Click on Sidebar items
  const navItems = await page.$$('nav button');
  for (let i = 0; i < navItems.length; i++) {
    await navItems[i].click();
    await new Promise(r => setTimeout(r, 1000));
  }
  
  const rootHtml = await page.evaluate(() => document.getElementById('root').innerHTML.substring(0, 500));
  console.log('ROOT HTML AFTER CLICKS:', rootHtml);
  
  await browser.close();
})();
