const https = require('https');
https.get('https://dev.max.ru/ui', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { console.log(data); });
});
