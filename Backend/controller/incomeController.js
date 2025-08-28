const Income = require("../models/income");
const xlsx = require("xlsx");

// Add Income
exports.addIncome = async (req, res) => {
  const userId = req.user.id;

  try {
    const { description, amount, date, category } = req.body;

    if (!description || !amount || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newIncome = new Income({
      userId,
      description,
      amount,
      date: new Date(date),
      category: category || "Other",
    });

    await newIncome.save();
    res.status(200).json(newIncome);
  } catch (error) {
    console.error("Add Income Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get All Income
exports.getAllIncome = async (req, res) => {
  const userId = req.user.id;

  try {
    const incomes = await Income.find({ userId }).sort({ date: -1 });
    res.json(incomes);
  } catch (error) {
    console.error("Get All Income Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete Income
exports.deleteIncome = async (req, res) => {
  try {
    await Income.findByIdAndDelete(req.params.id);
    res.json({ message: "Income deleted successfully" });
  } catch (error) {
    console.error("Delete Income Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateIncome = async (req, res) => {
  const incomeId = req.params.id;
  const { description, amount, date, category } = req.body;

  try {
    const updateData = {
      description,
      amount,
      category: category || "Other",
    };

    // Only add date if valid
    if (date && !isNaN(new Date(date).getTime())) {
      updateData.date = new Date(date);
    }

    const updatedIncome = await Income.findByIdAndUpdate(
      incomeId,
      updateData,
      { new: true }
    );

    if (!updatedIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.json(updatedIncome);
  } catch (error) {
    console.error("Update Income Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


// Download Income Excel
exports.downloadIncomeExcel = async (req, res) => {
  const userId = req.user.id;

  try {
    const incomes = await Income.find({ userId }).sort({ date: -1 });

    const data = incomes.map((item) => ({
      Description: item.description,
      Amount: item.amount,
      Date: item.date.toISOString().split("T")[0],
      Category: item.category || "Other",
    }));

    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(wb, ws, "Incomes");

    const filePath = "./income_details.xlsx";
    xlsx.writeFile(wb, filePath);

    res.download(filePath, "income_details.xlsx");
  } catch (error) {
    console.error("Download Income Excel Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
