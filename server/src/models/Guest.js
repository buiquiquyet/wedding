const mongoose = require("mongoose");
const guestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true });
module.exports = mongoose.model("Guest", guestSchema);
