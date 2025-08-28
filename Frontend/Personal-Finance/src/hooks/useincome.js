// src/hooks/useIncomeData.js
import { useEffect, useState } from "react";
import axiosInstance from "../Utils/axiosInstance";
import { API_PATHS } from "../Utils/API";

export const useIncomeData = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIncomes = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.DASHBOARD.INCOME.GET_ALL_INCOME, {
      });
      setIncomes(response.data);
    } catch (err) {
      console.error("Error fetching income data:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  return { incomes, loading, error, refetch: fetchIncomes };
};
