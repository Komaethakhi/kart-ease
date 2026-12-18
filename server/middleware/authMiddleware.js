const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Login aagirukkaana nu check pannum (401)
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authorized, no token" });
    }

    let decoded;
    try {
      decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    } catch {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, invalid or expired token" });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// Role check pannum (403)
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ success: false, message: "Forbidden: you do not have permission" });
    }
    next();
  };

module.exports = { protect, authorize };