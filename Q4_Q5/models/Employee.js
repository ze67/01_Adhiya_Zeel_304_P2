import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Counter from './Counter.js';

const employeeSchema = new mongoose.Schema({
  empId: { type: String, unique: true, index: true },   // Auto-generated (EMP0001)
  name: { type: String, required: true, trim: true },
  password: { type: String, required: true },           // Plain or hashed
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },

  // salary components
  basic: { type: Number, required: true, min: 0 },
  hra: { type: Number, default: 0, min: 0 },
  da: { type: Number, default: 0, min: 0 },
  allowance: { type: Number, default: 0, min: 0 },
  deductions: { type: Number, default: 0, min: 0 },

  netSalary: { type: Number, default: 0 } // computed & stored
}, { timestamps: true });

/* ----------------- Utility ----------------- */
function calcNet(doc) {
  const b = Number(doc.basic || 0);
  const hra = Number(doc.hra || 0);
  const da = Number(doc.da || 0);
  const alw = Number(doc.allowance || 0);
  const ded = Number(doc.deductions || 0);
  return b + hra + da + alw - ded;
}

/* ----------------- Middlewares ----------------- */
employeeSchema.pre('save', async function (next) {
  // Auto-generate empId only once (on create)
  if (this.isNew) {
    const c = await Counter.findOneAndUpdate(
      { _id: 'employee' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const num = String(c.seq).padStart(4, '0');
    this.empId = `EMP${num}`;
  }

  // 👉 store password (you can choose plain or hashed)
  // If you want hashed password, uncomment this:
  // if (this.isModified('password')) {
  //   this.password = await bcrypt.hash(this.password, 10);
  // }

  // Compute net salary
  if (this.isNew || this.isModified('basic') || this.isModified('hra') ||
      this.isModified('da') || this.isModified('allowance') || this.isModified('deductions')) {
    this.netSalary = calcNet(this);
  }

  next();
});

// Keep netSalary updated on update
employeeSchema.pre('findOneAndUpdate', function (next) {
  const upd = this.getUpdate() || {};
  const set = upd.$set || upd;

  if (['basic','hra','da','allowance','deductions'].some(k => k in set)) {
    const b = Number(set.basic ?? this._update.basic ?? 0);
    const hra = Number(set.hra ?? this._update.hra ?? 0);
    const da = Number(set.da ?? this._update.da ?? 0);
    const alw = Number(set.allowance ?? this._update.allowance ?? 0);
    const ded = Number(set.deductions ?? this._update.deductions ?? 0);

    const netSalary = b + hra + da + alw - ded;
    if (!upd.$set) upd.$set = {};
    upd.$set.netSalary = netSalary;

    this.setUpdate(upd);
  }
  next();
});

/* ----------------- Methods ----------------- */
employeeSchema.methods.comparePassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('Employee', employeeSchema);