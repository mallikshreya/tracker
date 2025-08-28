// controllers/dashboardController.js
const Income = require("../models/income");
const Expense = require("../models/expense");
const { Types } = require("mongoose");

exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const userObjectId = new Types.ObjectId(userId);

    // Total Income
    const totalIncomeAgg = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalIncome = totalIncomeAgg[0]?.total || 0;

    // Total Expenses
    const totalExpenseAgg = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalExpenses = totalExpenseAgg[0]?.total || 0;

    // Last 60 days income
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24*60*60*1000);
    const last60Income = await Income.find({
      userId,
      date: { $gte: sixtyDaysAgo }
    }).sort({ date: -1 });
    const incomeLast60Days = last60Income.reduce((sum, t) => sum + t.amount, 0);

    // Last 30 days expenses
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24*60*60*1000);
    const last30Expenses = await Expense.find({
      userId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 });
    const expensesLast30Days = last30Expenses.reduce((sum, t) => sum + t.amount, 0);

    // Recent transactions
    const incomeTxns  = await Income.find({ userId }).sort({ date: -1 }).limit(5);
    const expenseTxns = await Expense.find({ userId }).sort({ date: -1 }).limit(5);
    const recentTransactions = [
      ...incomeTxns .map(tx => ({ ...tx.toObject(), type: "income"  })),
      ...expenseTxns.map(tx => ({ ...tx.toObject(), type: "expense" })),
    ].sort((a,b)=> new Date(b.date) - new Date(a.date));

    return res.json({
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      last30DaysExpenses: {
        total: expensesLast30Days,
        transactions: last30Expenses
      },
      last60DaysIncome: {
        total: incomeLast60Days,
        transactions: last60Income
      },
      recentTransactions
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};
