import { Router } from "express";
import Admin from "../models/Admin.js";

const router = Router();

/**
 * GET /login
 * Render login page (if not already logged in)
 */
router.get("/login", (req, res) => {
  if (req.session?.admin) {
    return res.redirect("/dashboard");
  }
  res.render("login", { title: "Admin Login", error: req.session.error, success: req.session.success });
  req.session.error = null;   // clear flash message
  req.session.success = null;
});

/**
 * POST /login
 * Authenticate admin
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });

    if (!admin || !(await admin.verifyPassword(password))) {
      req.session.error = "Invalid email or password";
      return res.redirect("/login");
    }

    // Store admin in session
    req.session.admin = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
    };

    req.session.success = `Welcome, ${admin.name}!`;
    return res.redirect("/dashboard");

  } catch (err) {
    console.error("Login error:", err);
    req.session.error = "Login failed. Please try again.";
    return res.redirect("/login");
  }
});

/**
 * GET /logout
 * Destroy session and redirect to login
 */
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/login");
  });
});

export default router;