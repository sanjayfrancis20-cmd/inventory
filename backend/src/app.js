const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const productsRoute = require('./routes/products');

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.get('/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use('/api/products', productsRoute);

module.exports = app;
