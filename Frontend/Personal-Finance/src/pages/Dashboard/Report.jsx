import React, { useRef } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useReportData } from "../../hooks/useReportData";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50", "#00c49f", "#ff6f91", "#a29bfe"];

const Report = () => {
  const { incomeData, expenseData, mergedData, loading } = useReportData();
  const reportRef = useRef(null);

  // Generate dummy monthly trend data (replace with real from backend if needed)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyData = months.map((month, index) => ({
    month,
    income: 3000 + index * 500,
    expense: 2000 + index * 400,
  }));

  const totalIncome = mergedData.reduce((sum, d) => sum + d.income, 0);
  const totalExpense = mergedData.reduce((sum, d) => sum + d.expense, 0);
  const totalSavings = totalIncome - totalExpense;

  const handleDownloadPDF = async () => {
    const canvas = await html2canvas(reportRef.current);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("financial-report.pdf");
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-indigo-700">Financial Report</h1>
        <button
          onClick={handleDownloadPDF}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Download PDF
        </button>
      </div>

      <div ref={reportRef}>
        {loading ? (
          <p className="text-gray-500">Loading report data...</p>
        ) : (
          <>
            {/* 💰 Savings Summary */}
            <div className="bg-white p-6 rounded shadow-md mb-8">
              <h2 className="text-lg font-semibold text-emerald-700 mb-4">Savings Summary</h2>
              <div className="text-xl font-bold text-gray-700 mb-2">
                Total Income: ₹{totalIncome.toLocaleString()}
              </div>
              <div className="text-xl font-bold text-gray-700 mb-2">
                Total Expense: ₹{totalExpense.toLocaleString()}
              </div>
              <div className="text-xl font-bold text-green-600">
                Savings: ₹{totalSavings.toLocaleString()}
              </div>
            </div>

            {/* 🍰 Income and Expense Pie Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {/* Income */}
              <div className="bg-white p-6 rounded shadow-md">
                <h2 className="text-lg font-semibold text-green-700 mb-4">Income Breakdown</h2>
                {incomeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={incomeData} dataKey="value" nameKey="category" outerRadius={90} label>
                        {incomeData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 italic">No income data available.</p>
                )}
              </div>

              {/* Expense */}
              <div className="bg-white p-6 rounded shadow-md">
                <h2 className="text-lg font-semibold text-red-700 mb-4">Expense Breakdown</h2>
                {expenseData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={expenseData} dataKey="value" nameKey="category" outerRadius={90} label>
                        {expenseData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 italic">No expense data available.</p>
                )}
              </div>
            </div>

            {/* 📊 Bar Chart */}
            <div className="bg-white p-6 rounded shadow-md mb-10">
              <h2 className="text-lg font-semibold text-blue-700 mb-4">Income vs Expense by Category</h2>
              {mergedData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mergedData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="income" fill="#10B981" name="Income" />
                    <Bar dataKey="expense" fill="#F43F5E" name="Expense" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 italic">No data to display.</p>
              )}
            </div>

            {/* 📈 Monthly Trends */}
            <div className="bg-white p-6 rounded shadow-md">
              <h2 className="text-lg font-semibold text-purple-700 mb-4">Monthly Trends</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#10B981" name="Income" />
                  <Line type="monotone" dataKey="expense" stroke="#F43F5E" name="Expense" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Report;
