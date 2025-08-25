require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const { RedisStore } = require('connect-redis'); // v8+ named export
const { createClient } = require('redis');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Redis client (redis v5+) ----
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
});
redisClient.on('error', (err) => console.error('Redis Client Error:', err));
redisClient.connect().catch(console.error);

// ---- Session store ----
const store = new RedisStore({
  client: redisClient,
  prefix: 'q3:',
});

// ---- Express setup ----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    store,
    name: 'sid',
    secret: process.env.SESSION_SECRET || 'supersecretkey',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,            // set true behind HTTPS/proxy
      maxAge: 1000 * 60 * 10,   // 10 minutes
    },
  })
);

// ---- Demo routes (login flow) ----
const USER = { username: 'admin', password: '123456' };

app.get('/', (req, res) => {
  if (req.session.username) return res.redirect('/dashboard');
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === USER.username && password === USER.password) {
    req.session.username = username;
    return res.redirect('/dashboard');
  }
  res.status(401).render('login', { error: 'Invalid username or password' });
});

app.get('/dashboard', (req, res) => {
  if (!req.session.username) return res.redirect('/');
  res.render('dashboard', { username: req.session.username });
});

app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
      return res.status(500).send('Error logging out');
    }
    res.clearCookie('sid');
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});