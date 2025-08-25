import jwt from 'jsonwebtoken';

export function signForEmployee(emp) {
  return jwt.sign(
    { sub: emp._id.toString(), empId: emp.empId, email: emp.email, name: emp.name, role: 'employee' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '2h' }
  );
}

export function requireEmployeeJWT(req, res, next) {
  // Expect "Authorization: Bearer <token>"
  const h = req.headers.authorization || '';
  const [, token] = h.split(' ');
  if (!token) return res.status(401).json({ error: 'Missing token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { sub, empId, email, name, role }
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}