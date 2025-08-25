import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import Admin from './models/Admin.js';

const email = 'admin@erp.local';
const password = 'Admin@123';

(async () => {
  await connectDB(process.env.MONGO_URI);
  const exists = await Admin.findOne({ email });
  if (exists) {
    console.log('Admin already exists:', email);
    process.exit(0);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ email, passwordHash, name: 'Super Admin' });
  console.log('Admin created:', { email, password });
  process.exit(0);
})();