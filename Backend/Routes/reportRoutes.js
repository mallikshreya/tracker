// routes/reportRoutes.js
const express = require("express");
const {
  getIncomeReport,
  getExpenseReport,
  getSavingsReport,
  getCategorySummary,
} = require("../controller/reportController");

const { protect } = require("../middleware/authmiddleware");

const router = express.Router();

// Income report
router.get("/income", protect, getIncomeReport);

// Expense report
router.get("/expense", protect, getExpenseReport);

// Savings report (Income - Expense)
router.get("/savings", protect, getSavingsReport);

// Category-wise expense summary
router.get("/category-summary", protect, getCategorySummary);

module.exports = router;
