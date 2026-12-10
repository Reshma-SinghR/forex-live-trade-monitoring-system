const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 3000));
  
  const res = await page.evaluate(() => {
    const root = document.getElementById('root');
    const style = window.getComputedStyle(root);
    return {
      opacity: style.opacity,
      display: style.display,
      visibility: style.visibility,
      width: style.width,
      height: style.height,
      bg: style.backgroundColor,
      position: style.position,
      zIndex: style.zIndex
    };
  });
  console.log('ROOT STYLE:', res);
  await browser.close();
})();
