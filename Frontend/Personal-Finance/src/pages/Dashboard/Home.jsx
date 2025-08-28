// src/pages/Dashboard/Home.jsx
import React, { useMemo } from "react";
import { useDashboardData } from "../../hooks/useDashboardData";
import {
  FaChartPie,
  FaArrowUp,
  FaArrowDown,
  FaFileAlt,
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const Home = () => {
  const { dashboardData, loading, error } = useDashboardData();

  // Always call hooks here before any return
  // Get last 3 months (including current)
  const last3Months = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ month: d.getMonth(), year: d.getFullYear() });
    }
    return months;
  }, []);

  // Prepare line chart data for last 3 months
  // Summing income and expenses by month-year
  const lineChartData = useMemo(() => {
    if (!dashboardData) return [];

    const { recentTransactions = [] } = dashboardData;

    // Initialize data for last 3 months
    const data = last3Months.map(({ month, year }) => ({
      monthName: MONTH_NAMES[month],
      income: 0,
      expenses: 0,
    }));

    recentTransactions.forEach((tx) => {
      const txDate = new Date(tx.date);
      const txMonth = txDate.getMonth();
      const txYear = txDate.getFullYear();

      // Find matching month-year index
      const idx = last3Months.findIndex(
        ({ month, year }) => month === txMonth && year === txYear
      );
      if (idx !== -1) {
        if (tx.type === "income") {
          data[idx].income += Number(tx.amount);
        } else if (tx.type === "expense") {
          data[idx].expenses += Number(tx.amount);
        }
      }
    });

    // Round amounts for neatness
    return data.map((item) => ({
      ...item,
      income: Math.round(item.income),
      expenses: Math.round(item.expenses),
    }));
  }, [dashboardData, last3Months]);

  if (loading) return <p>Loading dashboard data…</p>;
  if (error)
    return (
      <p className="text-red-600">
        Error loading dashboard data: {error.message}
      </p>
    );

  const {
    totalIncome = 0,
    totalExpenses = 0,
    recentTransactions = [],
  } = dashboardData || {};

  const summaryData = [
    {
      title: "Total Expenses",
      amount: totalExpenses.toLocaleString(),
      color: "bg-rose-500",
      icon: <FaArrowDown className="text-2xl" />,
    },
    {
      title: "Total Income",
      amount: totalIncome.toLocaleString(),
      color: "bg-emerald-500",
      icon: <FaArrowUp className="text-2xl" />,
    },
    {
      title: "Budget Left",
      amount: (totalIncome - totalExpenses).toLocaleString(),
      color: "bg-amber-400",
      icon: <FaChartPie className="text-2xl" />,
    },
    {
      title: "Reports Generated",
      amount: recentTransactions.length.toString(),
      color: "bg-sky-600",
      icon: <FaFileAlt className="text-2xl" />,
    },
  ];

  const pieData = [
    { name: "Expenses", value: totalExpenses },
    { name: "Budget Left", value: totalIncome - totalExpenses },
  ];

  const COLORS = ["#F43F5E", "#10B981"]; // Rose + Emerald

  return (
    <div className="flex flex-col gap-8 p-6">
      <h1 className="text-3xl font-bold text-indigo-700">Dashboard</h1>
      <p className="text-gray-600 max-w-xl">
        Here's a snapshot of your personal finance today.
      </p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryData.map(({ title, amount, color, icon }) => (
          <div
            key={title}
            className={`rounded-xl shadow-md p-6 text-white ${color} flex flex-col gap-2 hover:scale-105 transition-transform duration-300`}
          >
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">{title}</h2>
              {icon}
            </div>
            <p className="text-3xl font-bold">{amount}</p>
          </div>
        ))}
      </div>

      {/* Pie Chart */}
      <div className="w-full h-96 bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Income Distribution
        </h2>
        <ResponsiveContainer width="100%" height="80%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={110}
              innerRadius={50}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
              paddingAngle={3}
              startAngle={90}
              endAngle={-270}
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: "#f9fafb", borderRadius: 8 }}
              formatter={(value) => [`₹${value.toLocaleString()}`, "Amount"]}
            />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart for last 3 months */}
      <div className="w-full h-96 bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Income & Expenses - Last 3 Months
        </h2>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={lineChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="monthName" />
            <YAxis />
            <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
            <Legend verticalAlign="top" height={36} />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#10B981"
              activeDot={{ r: 8 }}
              name="Income"
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#F43F5E"
              name="Expenses"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Home;
