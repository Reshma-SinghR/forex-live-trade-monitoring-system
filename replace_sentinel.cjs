const fs = require('fs');
const glob = require('glob');

const files = glob.sync('components/**/*.tsx');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;
  
  if (content.includes('fetch("/api/sentinel/space-weather")')) {
    content = content.replace(/fetch\("\/api\/sentinel\/space-weather"\)/g, 'fetch("https://services.swpc.noaa.gov/json/planetary-k-index-recent.json")');
    changed = true;
  }
  
  if (content.includes('fetch("/api/sentinel/seismic")')) {
    content = content.replace(/fetch\("\/api\/sentinel\/seismic"\)/g, 'fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson")');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
}
