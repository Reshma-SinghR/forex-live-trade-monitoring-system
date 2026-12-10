const fs = require('fs');

['server/auto-trade.ts', 'server/server.ts'].forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(
      /process\.env\.OANDA_TOKEN \|\| 'aa673913bacf8db53f476a6a81f64697-3a9799e90814bcc550920b0ac036fab3'/g,
      "'aa673913bacf8db53f476a6a81f64697-3a9799e90814bcc550920b0ac036fab3'"
    );
    // Just in case it was the old one
    content = content.replace(
      /process\.env\.OANDA_TOKEN \|\| '7928b5c8650d7d42d1a0345db8cec5e7-43694b011a06fca36b0db34b33946690'/g,
      "'aa673913bacf8db53f476a6a81f64697-3a9799e90814bcc550920b0ac036fab3'"
    );
    fs.writeFileSync(file, content);
  }
});
