const fs = require('fs');

(async () => {
    // Check if auto-trade has been patched with correct ENV logic
    console.log("Checking telegram keys:");
    console.log("TELEGRAM_BOT_TOKEN", process.env.TELEGRAM_BOT_TOKEN ? "present" : "missing");
    console.log("TELEGRAM_CHAT_ID", process.env.TELEGRAM_CHAT_ID ? "present" : "missing");
    console.log("Tele", process.env.Tele ? "present" : "missing");
})();
