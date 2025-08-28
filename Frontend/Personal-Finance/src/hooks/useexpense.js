// src/hooks/useExpenseData.js
import { useEffect, useState } from "react";
import axiosInstance from "../Utils/axiosInstance";
import { API_PATHS } from "../Utils/API";

export const useExpenseData = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchExpenses = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.DASHBOARD.EXPENSE.GET_ALL_EXPENSE);
      setExpenses(response.data);
    } catch (err) {
      console.error("Error fetching expense data:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  return { expenses, loading, error, refetch: fetchExpenses };
};
