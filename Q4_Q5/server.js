import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import morgan from 'morgan';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import methodOverride from 'method-override';
import expressLayouts from 'express-ejs-layouts';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { addLocals, requireAdmin } from './middleware/auth.js';

// Admin routes (session + EJS)
import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employees.js';

// Employee routes (JWT + JSON)
import empAuthRoutes from './routes/empAuth.js';
import employeeApiRoutes from './routes/employeeApi.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- Database ---
await connectDB(process.env.MONGO_URI);

// --- View engine (for Admin only) ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// --- Middleware ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

// --- Session (Admin only) ---
app.use(session({
  secret: process.env.SESSION_SECRET || 'changeme',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: { maxAge: 1000 * 60 * 60 * 2 } // 2h
}));

app.use(addLocals);

// --- Admin Routes (EJS) ---
app.use('/', authRoutes);
app.get('/', (req, res) => res.redirect('/dashboard'));
app.get('/dashboard', requireAdmin, (req, res) => {
  res.render('dashboard', { title: 'Dashboard' });
});
app.use('/employees', employeeRoutes);

// --- Employee Site (JWT + JSON + static HTML) ---
app.use('/api/emp/auth', empAuthRoutes);        // login, register, JWT auth
app.use('/api/emp', employeeApiRoutes);         // profile, leave application

// Serve static employee frontend (HTML, CSS, JS)
app.use('/employee', express.static(path.join(__dirname, 'public/employee')));

// --- 404 ---
app.use((req, res) => {
  // If request expects HTML → show 404.ejs
  if (req.accepts('html')) {
    res.status(404).render('404', { title: 'Not Found' });
  } else {
    res.status(404).json({ error: 'Not Found' });
  }
});

// --- Start ---
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`✅ Server running on http://localhost:${port}`));