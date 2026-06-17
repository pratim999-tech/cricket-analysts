const https = require('https');

https.get('https://api.cricketdata.org/v1/currentMatches?apikey=606a2979-069f-408f-9bc5-62c9ae5ca821', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    require('fs').writeFileSync('api-response.json', data);
    console.log('Saved to api-response.json');
  });
}).on('error', (err) => {
  console.error(err.message);
});
