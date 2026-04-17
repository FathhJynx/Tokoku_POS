const https = require('https');

https.get('https://openrouter.ai/api/v1/models', (resp) => {
  let data = '';

  resp.on('data', (chunk) => {
    data += chunk;
  });

  resp.on('end', () => {
    const models = JSON.parse(data).data;
    const freeModels = models.filter(m => m.id.includes('free') || m.pricing.prompt === "0").map(m => m.id);
    console.log("FREE MODELS:", freeModels.slice(0, 15));
  });

}).on("error", (err) => {
  console.log("Error: " + err.message);
});
