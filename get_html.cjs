const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 2000));
  const html = await page.evaluate(() => document.body.innerHTML);
  console.log('HTML length:', html.length);
  if (html.includes('Something went wrong') || html.includes('Global Error') || html.includes('Unhandled Rejection')) {
    console.log('FOUND ERROR BOUNDARY');
  } else {
    console.log('NO ERROR BOUNDARY');
  }
  await browser.close();
})();
