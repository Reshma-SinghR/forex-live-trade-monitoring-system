const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 5000));
  
  await page.screenshot({ path: 'test_desktop_final.png' });
  
  // also check if AppErrorBoundary is visible
  const hasError = await page.evaluate(() => document.body.innerText.includes('Application Error'));
  console.log('Has Error Boundary:', hasError);
  
  await browser.close();
})();
