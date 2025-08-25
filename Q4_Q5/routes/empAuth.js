const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Employee = require("../models/Employee");

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const emp = await Employee.findOne({ email });
    if (!emp) return res.status(400).json({ error: "Employee not found" });

    const isMatch = await bcrypt.compare(password, emp.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign({ id: emp._id }, "secretkey", { expiresIn: "1h" });
    res.json({ token, employee: { id: emp._id, name: emp.name, email: emp.email } });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;