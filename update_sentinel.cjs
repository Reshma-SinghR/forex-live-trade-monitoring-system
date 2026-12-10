const fs = require('fs');
const file = 'components/StageTwoNeuralView.tsx';
let content = fs.readFileSync(file, 'utf-8');

content = content.replace(/await fetch\("https:\/\/services\.swpc\.noaa\.gov\/json\/planetary-k-index-recent\.json"\)/g, "await fetch('/api/sentinel/space-weather')");
content = content.replace(/await fetch\("https:\/\/services\.swpc\.noaa\.gov\/json\/alerts\.json"\)/g, "await fetch('/api/sentinel/space-weather-alerts')"); // unused mostly now
content = content.replace(/await fetch\("https:\/\/earthquake\.usgs\.gov\/earthquakes\/feed\/v1\.0\/summary\/4\.5_week\.geojson"\)/g, "await fetch('/api/sentinel/seismic')");

fs.writeFileSync(file, content);
console.log("Updated Sentinel");
