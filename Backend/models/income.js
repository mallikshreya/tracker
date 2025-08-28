const mongoose = require("mongoose");

const IncomeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  category: { type: String, default: "Other" }, // ✅ Add this line
});

module.exports = mongoose.models.Income || mongoose.model("Income", IncomeSchema);
