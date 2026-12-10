const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

// Find all occurrences of "export async function fetchLivePrice"
const regex = /export async function fetchLivePrice/g;
let matches = [];
let match;
while ((match = regex.exec(content)) !== null) {
  matches.push(match.index);
}

if (matches.length > 1) {
    // Delete from the first fetchLivePrice to the second fetchLivePrice
    content = content.substring(0, matches[0]) + content.substring(matches[1]);
    fs.writeFileSync('server/auto-trade.ts', content);
    console.log("Fixed duplicates");
} else {
    console.log("No duplicates found");
}
