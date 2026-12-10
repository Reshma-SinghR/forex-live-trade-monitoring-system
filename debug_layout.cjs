const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  
  page.on('console', msg => console.log('CONSOLE:', msg.text()));
  
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 6000));
  
  const layoutInfo = await page.evaluate(() => {
    function getElInfo(selector) {
      const el = document.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return {
        selector,
        rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        zIndex: style.zIndex,
        bg: style.backgroundColor
      };
    }
    
    return {
      root: getElInfo('#root'),
      appContainer: getElInfo('#root > div'),
      sidebar: getElInfo('aside'),
      main: getElInfo('main'),
      propFirm: getElInfo('main > div > div > div'),
      bodyBg: window.getComputedStyle(document.body).backgroundColor
    };
  });
  
  console.log(JSON.stringify(layoutInfo, null, 2));
  
  await browser.close();
})();
