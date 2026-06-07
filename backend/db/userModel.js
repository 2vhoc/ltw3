const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: true, trim: true },
  last_name: { type: String, required: true, trim: true },
  location: { type: String, default: "", trim: true },
  description: { type: String, default: "", trim: true },
  occupation: { type: String, default: "", trim: true },
  login_name: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
});

module.exports = mongoose.model.Users || mongoose.model("Users", userSchema);
