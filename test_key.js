const https = require('https');

https.get('https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA&key=AIzaSyCxfPtbVmgTqv1kjPy4pVn9eb9GMXHRYYg', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log("Status Code:", res.statusCode);
    const parsed = JSON.parse(data);
    console.log("Response:", parsed.status, parsed.error_message || "");
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
