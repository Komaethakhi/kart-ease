require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const run = async () => {
  const [email, newPassword] = process.argv.slice(2);

  if (!email || !newPassword) {
    console.error("Usage: node utils/resetPassword.js <email> <new-password>");
    process.exit(1);
  }
  if (newPassword.length < 6) {
    console.error("Password must be at least 6 characters");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    console.error(`No user found with email ${email}`);
    process.exit(1);
  }

  user.password = newPassword; // pre-save hook hash pannum
  await user.save();

  console.log(`Password reset for ${user.email}`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});