function isTradingSession() {
  const now = new Date();
  const day = now.getUTCDay();
  if (day === 0 || day === 6) return false;
  
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const istMinutesTotal = utcHours * 60 + utcMinutes + 330;
  
  const istHours = Math.floor(istMinutesTotal / 60) % 24;
  const istMinutes = istMinutesTotal % 60;
  const timeInMins = istHours * 60 + istMinutes;
  
  if (timeInMins >= 750 || timeInMins <= 150) {
    return true;
  }
  return false;
}
console.log("UTC Time:", new Date().toISOString());
console.log("isTradingSession:", isTradingSession());
