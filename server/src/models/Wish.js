const mongoose = require("mongoose");
const wishSchema = new mongoose.Schema({
  guestName: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, minlength: 2, maxlength: 1000 }
}, { timestamps: true });
module.exports = mongoose.model("Wish", wishSchema);
