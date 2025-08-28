const Expense = require("../models/Expense");
const ExcelJS = require("exceljs"); // ✅ Add this line

// Add Expense
exports.addExpense = async (req, res) => {
  try {
    const { description, amount, date, category } = req.body;
    const userId = req.user.id;

    const newExpense = new Expense({
      description,
      amount,
      date,
      category,
      userId, // ✅ Use 'userId' instead of 'user' to match model
    });

    await newExpense.save();
    res.status(201).json(newExpense);
  } catch (error) {
    console.error("Add Expense Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get All Expenses
exports.getAllExpenses = async (req, res) => {
  try {
    const userId = req.user.id;
    const expenses = await Expense.find({ userId }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    console.error("Get Expenses Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete Expense
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }
    res.json({ message: "Expense deleted" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update Expense Category
exports.updateExpenseCategory = async (req, res) => {
  try {
    const expenseId = req.params.id;
    const { category } = req.body;

    if (!category) {
      return res.status(400).json({ message: "Category is required" });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      expenseId,
      { category },
      { new: true }
    );

    if (!updatedExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(updatedExpense);
  } catch (error) {
    console.error("Update Category Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Download Expense Excel
exports.downloadExpenseExcel = async (req, res) => {
  try {
    const userId = req.user.id;
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Expenses");

    worksheet.columns = [
      { header: "Date", key: "date", width: 15 },
      { header: "Description", key: "description", width: 30 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Category", key: "category", width: 20 },
    ];

    expenses.forEach((exp) => {
      worksheet.addRow({
        date: exp.date.toISOString().split("T")[0],
        description: exp.description,
        amount: exp.amount,
        category: exp.category,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=expenses.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Download Expense Excel Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
