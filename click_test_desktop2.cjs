const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 4000));
  
  const elementAtCenter = await page.evaluate(() => {
    const el = document.elementFromPoint(640, 360);
    return el ? { tag: el.tagName, className: el.className, id: el.id, text: el.textContent ? el.textContent.substring(0, 50) : '' } : null;
  });
  console.log('Element at center:', elementAtCenter);
  
  const allElements = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*'))
      .map(el => {
         const style = window.getComputedStyle(el);
         return {
           tag: el.tagName,
           className: el.className,
           id: el.id,
           zIndex: style.zIndex,
           position: style.position,
           width: style.width,
           height: style.height,
           bg: style.backgroundColor
         };
      })
      .filter(x => (x.width === '1280px' || x.height === '720px' || parseInt(x.width) >= 1280) && parseInt(x.zIndex) > 0);
  });
  console.log('Overlay elements:', allElements);
  
  await browser.close();
})();
