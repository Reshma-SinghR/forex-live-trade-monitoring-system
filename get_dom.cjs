const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 3000));
  
  const overlays = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('*')).filter(el => {
      const style = window.getComputedStyle(el);
      if (style.position === 'fixed' || style.position === 'absolute') {
        const rect = el.getBoundingClientRect();
        if (rect.width >= window.innerWidth * 0.9 && rect.height >= window.innerHeight * 0.9) {
          return true;
        }
      }
      return false;
    });
    return els.map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      bg: window.getComputedStyle(el).backgroundColor,
      opacity: window.getComputedStyle(el).opacity,
      visibility: window.getComputedStyle(el).visibility,
      display: window.getComputedStyle(el).display,
      zIndex: window.getComputedStyle(el).zIndex
    }));
  });
  console.log('OVERLAYS:', overlays);
  await browser.close();
})();
