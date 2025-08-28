export const BASE_URL = "http://192.168.29.104:8000"; // 👈 not localhost

export const API_PATHS = {
  DASHBOARD: {
    // 🔐 Auth routes
    AUTH: {
      LOGIN: "/api/auth/login",
      REGISTER: "/api/auth/register",
      GET_USER_INFO: "/api/auth/getUser",
      GET_PROFILE_PHOTO: "/api/auth/profilePhoto",  // ✅ Add this
      UPDATE_USER: "/api/auth/updateUser",          // ✅ Add this too if not yet
    },

    // 📊 Dashboard summary
    GET_DATA: "/api/dashboard",

    // 💰 Income routes
    INCOME: {
      ADD_INCOME: "/api/income/add",
      GET_ALL_INCOME: "/api/income/get",
      DELETE_INCOME: (incomeId) => `/api/income/${incomeId}`,
      DOWNLOAD_INCOME: "/api/income/downloadexcel",
      EDIT_INCOME: (incomeId) => `/api/income/edit/${incomeId}`,
    },

    // 💸 Expense routes
    EXPENSE: {
      ADD_EXPENSE: "/api/expense/add",
      GET_ALL_EXPENSE: "/api/expense/get",
      DELETE_EXPENSE: (expenseId) => `/api/expense/${expenseId}`,
      DOWNLOAD_EXPENSE: "/api/expense/downloadexcel",
      EDIT_EXPENSE: (expenseId) => `/api/expense/edit/${expenseId}`,
    },

    // 📤 Upload/Import routes
    UPLOAD: {
      PDF_TO_EXCEL: "/api/upload/pdf-to-excel",
      EXCEL_TO_TRANSACTIONS: "/api/excel/upload-excel",
    },

    // 📈 Report routes
    REPORT: {
      INCOME: "/api/report/income",
      EXPENSE: "/api/report/expense",
      SAVINGS: "/api/report/savings",
      CATEGORY_SUMMARY: "/api/report/category-summary",
    },
  },
};

