import { Router } from 'express';
import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js';
import { requireEmployeeJWT } from '../middleware/jwt.js';

const router = Router();

/**
 * GET /api/me
 * Header: Authorization: Bearer <token>
 */
router.get('/me', requireEmployeeJWT, async (req, res) => {
  const emp = await Employee.findById(req.user.sub);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });
  res.json({
    empId: emp.empId,
    name: emp.name,
    email: emp.email,
    salary: {
      basic: emp.basic, hra: emp.hra, da: emp.da, allowance: emp.allowance,
      deductions: emp.deductions, netSalary: emp.netSalary
    }
  });
});

/**
 * POST /api/leaves
 * body: { date, reason }
 * creates Pending leave
 */
router.post('/leaves', requireEmployeeJWT, async (req, res) => {
  try {
    const { date, reason } = req.body;
    if (!date || !reason) return res.status(400).json({ error: 'date and reason are required' });

    const leave = await Leave.create({
      employee: req.user.sub,
      date: new Date(date),
      reason,
      granted: null // pending
    });

    res.status(201).json({ message: 'Leave submitted', leave });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Unable to submit leave' });
  }
});

/**
 * GET /api/leaves
 * list current employee’s leaves
 */
router.get('/leaves', requireEmployeeJWT, async (req, res) => {
  const leaves = await Leave.find({ employee: req.user.sub }).sort({ createdAt: -1 });
  res.json(leaves);
});

export default router;