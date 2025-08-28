const fs = require("fs");
const XLSX = require("xlsx");
const Transaction = require("../models/Transaction");
const Income = require("../models/Income");
const Expense = require("../models/Expense");

// Merchant keyword-to-category mapping
const merchant_categories = {
  amazon: "Shopping",
  flipkart: "Shopping",
  myntra: "Shopping",
  swiggy: "Food",
  zomato: "Food",
  uber: "Transport",
  ola: "Transport",
  irctc: "Travel",
  indigo: "Travel",
  airindia: "Travel",
  electricity: "Utilities",
  airtel: "Utilities",
  vodafone: "Utilities",
  paytm: "Wallet",
  phonepe: "Wallet",
  google: "Wallet",
  axis: "Bank Transfer",
  hdfc: "Bank Transfer",
  sbi: "Bank Transfer",
  setu: "UPI Transfer",
  netflix: "Entertainment"
};

function detectCategory(description = "") {
  const lower = description.toLowerCase();
  for (const keyword in merchant_categories) {
    if (lower.includes(keyword)) {
      return merchant_categories[keyword];
    }
  }
  return "Other";
}

exports.uploadTransactions = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const filePath = req.file.path;

  try {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    const userId = req.user.id;

    const transactions = data.map((row) => {
      const dateRaw = row.date || row.Date || null;
      const date = dateRaw ? new Date(dateRaw) : new Date();
      const description = row.Details || row.details || "No Description";

      const debit = parseFloat(row.debit || row.Debit || 0) || 0;
      const credit = parseFloat(row.credit || row.Credit || 0) || 0;
      const amount = credit - debit;

      const category = detectCategory(description);

      return {
        userId,
        date,
        description,
        debit,
        credit,
        amount,
        category
      };
    });

    await Transaction.insertMany(transactions);

    for (const tx of transactions) {
      const common = {
        userId: tx.userId,
        date: tx.date,
        description: tx.description,
        amount: Math.abs(tx.amount),
        category: tx.category
      };

      if (tx.credit > 0) {
        await Income.create(common);
      } else if (tx.debit > 0) {
        await Expense.create(common);
      }
    }

    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to delete uploaded Excel:", err);
    });

    res.json({
      count: transactions.length,
      transactions,
      message: "Transactions saved and categorized."
    });
  } catch (error) {
    console.error("Error parsing Excel or saving to DB:", error);
    fs.unlink(filePath, () => {});
    res.status(500).json({ error: "Failed to parse Excel file or save data" });
  }
};
