const Income = require("../models/income");
const Expense = require("../models/Expense");

// Income Report
exports.getIncomeReport = async (req, res) => {
  const userId = req.user.id;

  try {
    const incomeData = await Income.find({ userId }).sort({ date: -1 });

    const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);

    res.json({
      total: totalIncome,
      records: incomeData,
    });
  } catch (error) {
    console.error("Income Report Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Expense Report
exports.getExpenseReport = async (req, res) => {
  const userId = req.user.id;

  try {
    const expenseData = await Expense.find({ userId }).sort({ date: -1 });

    const totalExpense = expenseData.reduce((sum, item) => sum + item.amount, 0);

    res.json({
      total: totalExpense,
      records: expenseData,
    });
  } catch (error) {
    console.error("Expense Report Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Savings Report (Income - Expense)
exports.getSavingsReport = async (req, res) => {
  const userId = req.user.id;

  try {
    const incomes = await Income.find({ userId });
    const expenses = await Expense.find({ userId });

    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const savings = totalIncome - totalExpense;

    res.json({
      income: totalIncome,
      expense: totalExpense,
      savings,
    });
  } catch (error) {
    console.error("Savings Report Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Category-wise Summary (for Expense)
exports.getCategorySummary = async (req, res) => {
  const userId = req.user.id;

  try {
    const expenses = await Expense.find({ userId });

    const categoryMap = {};

    expenses.forEach((item) => {
      const category = item.category || "Other";
      categoryMap[category] = (categoryMap[category] || 0) + item.amount;
    });

    const summary = Object.keys(categoryMap).map((cat) => ({
      category: cat,
      total: categoryMap[cat],
    }));

    res.json(summary);
  } catch (error) {
    console.error("Category Summary Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

