import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { BASE_URL, API_PATHS } from "../Utils/API";

export const useReportData = () => {
  const [incomeData, setIncomeData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);

  const groupByCategory = (records) => {
    const map = {};
    records.forEach(({ category = "Uncategorized", amount }) => {
      const numericAmount = parseFloat(amount) || 0;
      map[category] = (map[category] || 0) + numericAmount;
    });
    return Object.entries(map).map(([category, value]) => ({ category, value }));
  };

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const token = localStorage.getItem("token");

        const [incomeRes, expenseRes] = await Promise.all([
          axios.get(`${BASE_URL}${API_PATHS.DASHBOARD.REPORT.INCOME}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${BASE_URL}${API_PATHS.DASHBOARD.REPORT.EXPENSE}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setIncomeData(groupByCategory(incomeRes.data.records || []));
        setExpenseData(groupByCategory(expenseRes.data.records || []));
      } catch (err) {
        console.error("Failed to fetch report data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const mergedData = useMemo(() => {
    const incomeMap = Object.fromEntries(incomeData.map(i => [i.category, i.value]));
    const expenseMap = Object.fromEntries(expenseData.map(e => [e.category, e.value]));
    const categories = new Set([...Object.keys(incomeMap), ...Object.keys(expenseMap)]);
    return Array.from(categories).map(category => ({
      category,
      income: incomeMap[category] || 0,
      expense: expenseMap[category] || 0,
    }));
  }, [incomeData, expenseData]);

  return { incomeData, expenseData, mergedData, loading };
};
