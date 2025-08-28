// src/components/Layout/SideMenu.jsx
import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChartPie, FaExchangeAlt, FaFileUpload, FaFileAlt, FaCog, FaUser } from "react-icons/fa";
import { UserContext } from "../../contexts/UserContexts"; // ✅ correct context, not provider

const menuItems = [
  { name: "Dashboard", path: "/Dashboard", icon: <FaChartPie /> },
  { name: "Transactions", path: "/Transaction", icon: <FaExchangeAlt /> },
  { name: "Income", path: "/Income", icon: <FaFileUpload /> },
  { name: "Expense", path: "/Expense", icon: <FaFileUpload /> },
  { name: "Reports", path: "/Report", icon: <FaFileAlt /> },
  { name: "Settings", path: "/Settings", icon: <FaCog /> },
];

const SideMenu = ({ closeSidebar }) => {
  const location = useLocation();
  const { user } = useContext(UserContext); // ✅ this is correct now

  return (
    <div className="w-64 h-screen bg-indigo-600 text-white p-4 flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Finance Tracker</h2>
        {user?.name && (
          <div className="mt-2 flex items-center text-sm text-indigo-100 gap-2">
            <FaUser />
            <span>{user.name}</span>
          </div>
        )}
      </div>

      <ul className="space-y-3 flex-grow">
        {menuItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-md hover:bg-indigo-500 ${
                location.pathname === item.path ? "bg-indigo-500" : ""
              }`}
              onClick={closeSidebar}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SideMenu;
