const express = require("express");
const {
  addExpense,
  getAllExpenses,
  deleteExpense,
  updateExpenseCategory,
  downloadExpenseExcel,
} = require("../controller/expenseController");

const { protect } = require("../middleware/authmiddleware");

const router = express.Router();

router.post("/add", protect, addExpense);
router.get("/get", protect, getAllExpenses);
router.put("/edit/:id", protect, updateExpenseCategory);
router.delete("/:id", protect, deleteExpense);
router.get("/downloadexcel", protect, downloadExpenseExcel); // 👈 Added download route

module.exports = router;
