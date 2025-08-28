const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  generatedAt: {
    type: Date,
    default: Date.now,
  },
  summary: [
    {
      category: { type: String, required: true },
      income: { type: Number, default: 0 },
      expense: { type: Number, default: 0 },
    },
  ],
  totalIncome: {
    type: Number,
    required: true,
  },
  totalExpense: {
    type: Number,
    required: true,
  },
  savings: {
    type: Number,
    required: true,
  },
  downloaded: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("Report", reportSchema);
