
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { customAlphabet } = require('nanoid');
const Url = require('./models/Url');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/urlshort';

mongoose.connect(MONGO, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(()=> console.log('Mongo connected'))
  .catch(err => { console.error(err); process.exit(1); });

const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const nanoid = customAlphabet(alphabet, 7); 

app.post('/api/shorten', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'Missing url' });

    const normalized = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;

    let existing = await Url.findOne({ original_url: normalized });
    if (existing) {
      return res.json({ short_code: existing.short_code, short_url: `${process.env.BASE_URL || req.get('host')}/${existing.short_code}` });
    }

    let code;
    let tries = 0;
    do {
      code = nanoid();
      tries++;
      if (tries > 5) break;
    } while (await Url.findOne({ short_code: code }));

    const doc = await Url.create({ original_url: normalized, short_code: code });
    const base = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, '') : `${req.protocol}://${req.get('host')}`;
    res.json({ short_code: doc.short_code, short_url: `${base}/${doc.short_code}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/:shortcode', async (req, res) => {
  try {
    const { shortcode } = req.params;
    const doc = await Url.findOne({ short_code: shortcode });
    if (!doc) return res.status(404).send('Not found');
    doc.visits = (doc.visits || 0) + 1;
    await doc.save();
    return res.redirect(doc.original_url); 
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/admin/list', async (req, res) => {
  try {
    const list = await Url.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, ()=> console.log(`Server running on ${PORT}`));
