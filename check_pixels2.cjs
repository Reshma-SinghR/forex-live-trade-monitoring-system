const fs = require('fs');
const PNG = require('pngjs').PNG;

fs.createReadStream('screenshot_desktop.png')
  .pipe(new PNG())
  .on('parsed', function() {
    let blackCount = 0;
    let otherCount = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        let idx = (this.width * y + x) << 2;
        let r = this.data[idx];
        let g = this.data[idx+1];
        let b = this.data[idx+2];
        if (r < 10 && g < 10 && b < 10) {
          blackCount++;
        } else {
          otherCount++;
        }
      }
    }
    console.log(`Black pixels: ${blackCount}, Other: ${otherCount}, Total: ${this.width * this.height}`);
  });
