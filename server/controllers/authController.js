const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;

const sendAuth = (res, status, user) =>
  res.status(status).json({
    success: true,
    token: generateToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
    },
  });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const errors = [];
    if (typeof name !== "string" || !name.trim()) errors.push("Name is required");
    if (typeof email !== "string" || !EMAIL_REGEX.test(email)) errors.push("Valid email is required");
    if (typeof password !== "string" || password.length < 6) {
      errors.push("Password must be at least 6 characters");
    } else if (password.length > 72) {
      errors.push("Password is too long");
    }
    if (typeof phone !== "string" || !PHONE_REGEX.test(phone)) errors.push("Valid phone number is required");

    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(", ") });
    }

    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    // role body-la irundhu edukkala. Public register-la yaarum admin aaga mudiyaadhu
    const user = await User.create({ name: name.trim(), email, password, phone: phone.trim() });
    sendAuth(res, 201, user);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

    // Email thappa, password thappa nu kaattama, rendukkum same message
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    sendAuth(res, 200, user);
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = (req, res) => {
  res.json({ success: true, user: req.user });
};