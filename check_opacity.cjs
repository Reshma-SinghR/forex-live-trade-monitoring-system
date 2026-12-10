const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 4000));
  
  const motionOpacity = await page.evaluate(() => {
    const el = document.querySelector('main > div > div'); // Should be motion.div
    if (!el) return 'Element not found';
    return {
      style: el.getAttribute('style'),
      computed: window.getComputedStyle(el).opacity,
      className: el.className
    };
  });
  
  console.log('MOTION DIV OPACITY:', motionOpacity);
  
  await browser.close();
})();
