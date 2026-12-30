// Image for the email: shows how many days are left (India time) when it is loaded.
const images = require('./_days.js');
module.exports = (req, res) => {
  const today = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5);
  const left = Date.UTC(2027, 0, 21) / 864e5 - today;
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(Buffer.from(images[left < 0 ? 'after' : Math.min(left, 30)], 'base64'));
};
