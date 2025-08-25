export function requireAdmin(req, res, next) {
  if (req.session?.admin) return next();
  req.session.error = 'Please login first.';
  return res.redirect('/login');
}

export function addLocals(req, res, next) {
  res.locals.admin = req.session?.admin || null;
  res.locals.success = req.session?.success;
  res.locals.error = req.session?.error;
  // clear flash
  delete req.session?.success;
  delete req.session?.error;
  next();
}