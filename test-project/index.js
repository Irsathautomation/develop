const express = require('express');
const _ = require('lodash');

const app = express();
const port = process.env.PORT || 3000;

// Example API key (this should trigger security scan)
const API_KEY = "sk-1234567890abcdef1234567890abcdef";

app.get('/', (req, res) => {
  const data = _.merge({}, req.query);
  res.json({ message: 'Hello World!', data });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
}); 