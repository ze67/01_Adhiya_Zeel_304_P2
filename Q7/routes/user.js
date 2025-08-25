const express = require("express");
const router = express.Router();
const Category = require("../models/Category");
const Product = require("../models/Product");

// Home Page
router.get("/", async (req, res) => {
  const categories = await Category.find();
  const products = await Product.find();
  res.render("user/home", { categories, products, cart: req.session.cart || [] });
});

// Add to Cart
router.post("/cart/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!req.session.cart) req.session.cart = [];
  req.session.cart.push(product);
  res.redirect("/");
});

// View Cart
router.get("/cart", (req, res) => {
  res.render("user/cart", { cart: req.session.cart || [] });
});

module.exports = router;