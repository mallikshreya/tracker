import React, { useState, useMemo } from "react";
import axios from "axios";
import { BASE_URL, API_PATHS } from "../../Utils/API";
import { FaTrash, FaDownload, FaPlus } from "react-icons/fa";
import { useIncomeData } from "../../hooks/useincome";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Income = () => {
  const { incomes, loading, error, refetch } = useIncomeData();
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    date: "",
    category: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editCategory, setEditCategory] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${BASE_URL}${API_PATHS.DASHBOARD.INCOME.ADD_INCOME}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );
      setFormData({ description: "", amount: "", date: "", category: "" });
      setShowForm(false);
      refetch();
    } catch (err) {
      console.error("Error adding income:", err);
      alert("Failed to add income.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `${BASE_URL}${API_PATHS.DASHBOARD.INCOME.DELETE_INCOME(id)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );
      refetch();
    } catch (err) {
      console.error("Error deleting income:", err);
      alert("Failed to delete income.");
    }
  };

  const handleUpdateCategory = async (id) => {
    try {
      await axios.put(
        `${BASE_URL}${API_PATHS.DASHBOARD.INCOME.EDIT_INCOME(id)}`,
        { category: editCategory },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );
      setEditingId(null);
      refetch();
    } catch (err) {
      console.error("Error updating category:", err);
      alert("Failed to update category.");
    }
  };

  const handleDownload = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}${API_PATHS.DASHBOARD.INCOME.DOWNLOAD_INCOME}`,
        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = "income_details.xlsx";
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download income data.");
    }
  };

  const dailyData = useMemo(() => {
    const grouped = {};
    incomes.forEach((item) => {
      const dateKey = new Date(item.date).toLocaleDateString();
      if (!grouped[dateKey]) grouped[dateKey] = 0;
      grouped[dateKey] += Number(item.amount);
    });
    return Object.entries(grouped).map(([date, total]) => ({
      date,
      amount: total,
    }));
  }, [incomes]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-indigo-700">Income Records</h1>
        <div className="flex gap-4">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
          >
            <FaPlus /> Add Income
          </button>
          <button
            onClick={handleDownload}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
          >
            <FaDownload /> Download Excel
          </button>
        </div>
      </div>

      {loading && <p>Loading incomes...</p>}
      {error && (
        <p className="text-red-500 mb-4">
          Error loading income data: {error.message || "Unknown error"}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleAddIncome}
          className="bg-gray-100 p-4 rounded mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4"
        >
          <input
            type="text"
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={formData.amount}
            onChange={handleChange}
            className="border p-2 rounded"
            required
            min="0"
            step="0.01"
          />
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          >
            <option value="">Select Category</option>
            <option value="Salary">Salary</option>
            <option value="Freelance">Freelance</option>
            <option value="Investments">Investments</option>
            <option value="Rental">Rental</option>
            <option value="Gifts">Gifts</option>
            <option value="Other">Other</option>
          </select>
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded col-span-1 sm:col-span-4 hover:bg-indigo-700"
          >
            Submit
          </button>
        </form>
      )}

      {dailyData.length > 0 && (
        <div className="mb-8 bg-white p-6 rounded shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            Daily Income Overview
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              <Bar dataKey="amount" fill="#6366F1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && incomes.length === 0 && <p>No income records found.</p>}

      {!loading && incomes.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border rounded shadow-md">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="py-2 px-4">Description</th>
                <th className="py-2 px-4">Amount</th>
                <th className="py-2 px-4">Date</th>
                <th className="py-2 px-4">Category</th>
                <th className="py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {incomes.map((income) => (
                <tr key={income._id} className="border-t">
                  <td className="py-2 px-4">{income.description}</td>
                  <td className="py-2 px-4">
                    ₹{Number(income.amount).toLocaleString()}
                  </td>
                  <td className="py-2 px-4">
                    {new Date(income.date).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4">
                    {editingId === income._id ? (
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="border p-1 rounded"
                      >
                        <option value="">Select Category</option>
                        <option value="Salary">Salary</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Investments">Investments</option>
                        <option value="Rental">Rental</option>
                        <option value="Gifts">Gifts</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      income.category || "N/A"
                    )}
                  </td>
                  <td className="py-2 px-4 flex gap-2">
                    {editingId === income._id ? (
                      <button
                        onClick={() => handleUpdateCategory(income._id)}
                        className="text-green-600 hover:text-green-800"
                        title="Save"
                      >
                        💾
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(income._id);
                          setEditCategory(income.category || "");
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        ✏️
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(income._id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Income;
