const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");
const flash = require("connect-flash");
const methodOverride = require("method-override");

const app = express();

// DB Connection
mongoose.connect("mongodb://127.0.0.1:27017/shopping_cart");

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: "secret", resave: false, saveUninitialized: true }));
app.use(flash());
app.use(methodOverride("_method"));

app.set("view engine", "ejs");

// Routes
app.use("/admin", require("./routes/admin"));
app.use("/", require("./routes/user"));

app.listen(3000, () => console.log("Server running on http://localhost:3000"));