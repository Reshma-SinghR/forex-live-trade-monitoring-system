const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 4000));
  
  const html = await page.evaluate(() => document.body.innerHTML);
  console.log('HTML length:', html.length);
  if (html.includes('Something went wrong') || html.includes('Global Error') || html.includes('Unhandled Rejection')) {
    console.log('FOUND ERROR BOUNDARY');
  } else {
    console.log('NO ERROR BOUNDARY');
  }
  
  await browser.close();
})();
