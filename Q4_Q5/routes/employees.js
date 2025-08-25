import { Router } from 'express';
import Employee from '../models/Employee.js';
import crypto from 'crypto';
import { sendMail } from '../config/mailer.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// helpers
function genPassword(len = 10) {
  // url-safe random string
  return crypto.randomBytes(16).toString('base64').replace(/[+/=]/g,'').slice(0, len);
}

// list
router.get('/', requireAdmin, async (req, res) => {
  const q = req.query.q?.trim();
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { empId: new RegExp(q, 'i') }] } : {};
  const emps = await Employee.find(filter).sort({ createdAt: -1 });
  res.render('employees/index', { title: 'Employees', emps, q: q || '' });
});

// new
router.get('/new', requireAdmin, (req, res) => {
  res.render('employees/new', { title: 'Add Employee' });
});

// create (send email)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, email, basic, hra, da, allowance, deductions } = req.body;

    const plainPassword = genPassword(10);
    const passwordHash = await Employee.hashPassword(plainPassword);

    const emp = await Employee.create({
      name, email,
      passwordHash,
      basic, hra, da, allowance, deductions
    });

    // email employee
    const appUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
    await sendMail({
      to: email,
      subject: `Welcome ${name} - Your Employee Account`,
      html: `
        <p>Hi ${name},</p>
        <p>Your employee account has been created.</p>
        <ul>
          <li><b>Employee ID:</b> ${emp.empId}</li>
          <li><b>Temporary Password:</b> ${plainPassword}</li>
        </ul>
        <p>Login URL (if enabled for employees): ${appUrl}</p>
        <p>Please change your password after first login.</p>
        <p>Regards,<br/>ERP Admin</p>
      `
    });

    req.session.success = `Employee ${emp.name} (${emp.empId}) created and emailed.`;
    res.redirect('/employees');
  } catch (e) {
    console.error(e);
    req.session.error = 'Failed to create employee. Check duplicate email or data.';
    res.redirect('/employees/new');
  }
});

// show
router.get('/:id', requireAdmin, async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  if (!emp) { req.session.error = 'Employee not found'; return res.redirect('/employees'); }
  res.render('employees/show', { title: `Employee ${emp.empId}`, emp });
});

// edit
router.get('/:id/edit', requireAdmin, async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  if (!emp) { req.session.error = 'Employee not found'; return res.redirect('/employees'); }
  res.render('employees/edit', { title: `Edit ${emp.empId}`, emp });
});

// update
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { name, email, basic, hra, da, allowance, deductions } = req.body;
    await Employee.findByIdAndUpdate(req.params.id, {
      $set: { name, email, basic, hra, da, allowance, deductions }
    });
    req.session.success = 'Employee updated';
    res.redirect('/employees');
  } catch (e) {
    console.error(e);
    req.session.error = 'Update failed';
    res.redirect(`/employees/${req.params.id}/edit`);
  }
});

// delete
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    req.session.success = 'Employee deleted';
    res.redirect('/employees');
  } catch (e) {
    console.error(e);
    req.session.error = 'Delete failed';
    res.redirect('/employees');
  }
});

export default router;