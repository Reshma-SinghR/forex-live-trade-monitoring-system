const https = require('https');

const data = JSON.stringify({
  model: 'deepseek/deepseek-r1:free',
  messages: [{ role: 'user', content: 'test' }]
});

const options = {
  hostname: 'openrouter.ai',
  port: 443,
  path: '/api/v1/chat/completions',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + (process.env.VITE_OPENROUTER_API_KEY || 'sk-or-v1-YOUR-LONG-KEY-HERE'),
    'Content-Length': data.length
  }
};

const req = https.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  let body = '';
  res.on('data', d => {
    body += d;
  });
  res.on('end', () => {
      console.log(body);
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
