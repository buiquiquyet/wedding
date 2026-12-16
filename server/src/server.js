require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const guestRoutes = require("./routes/guest.routes");
const wishRoutes = require("./routes/wish.routes");

const app = express();
app.use(cors({
  origin: (origin, callback) => {
    const allowed = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(x => x.trim());
    if (!origin || allowed.includes(origin)) return callback(null, true);
    return callback(new Error("Origin không được phép bởi CORS"));
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ success: true, message: "Wedding API is running" }));
app.use("/api/guests", guestRoutes);
app.use("/api/wishes", wishRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: err.message || "Lỗi máy chủ" });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`API listening at http://localhost:${PORT}`));
  })
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
