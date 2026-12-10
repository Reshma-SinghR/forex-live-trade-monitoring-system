const fs = require('fs');

async function fixFile(filename) {
    const content = fs.readFileSync(filename, 'utf8');
    
    console.log(`Fixing ${filename}...`);
    try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=' + process.env.GEMINI_API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    role: "user",
                    parts: [{ text: `
You are an expert TypeScript developer.
This file has a specific syntax error: everywhere a line consisting solely of "});" or ");" existed, it was accidentally deleted by an automated script.
For example, things like \`candles.forEach(() => { ... \n });\` or \`setTimeout(() => { ... \n });\` or \`setFormData({ ... \n });\` lost their closing tags!

Your task:
Carefully read the TypeScript React code and restore ONLY the missing \`});\`, \`);\`, or \`}\` brackets where they are clearly expected to make the code compile again.
Output ONLY the fully corrected TypeScript code. Do not output markdown blocks like \`\`\`tsx. Just the raw code. Do NOT truncate or skip sections. Keep all original parts intact.
            
Code:
${content}
` }]
                }]
            })
        });
        
        const data = await response.json();
        let fixed = data.candidates[0].content.parts[0].text;
        
        if(fixed.startsWith('\`\`\`tsx')) fixed = fixed.substring(6);
        if(fixed.startsWith('\`\`\`typescript')) fixed = fixed.substring(13);
        if(fixed.startsWith('\`\`\`')) fixed = fixed.substring(3);
        if(fixed.endsWith('\`\`\`')) fixed = fixed.substring(0, fixed.length-3);
        if(fixed.endsWith('\`\`\`\n')) fixed = fixed.substring(0, fixed.length-4);
        
        fs.writeFileSync(filename, fixed.trim());
        console.log(`Done fixing ${filename}`);
    } catch(e) {
        console.error(e);
    }
}

fixFile('components/StageTwoNeuralView.tsx');
