// src/App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";

import Home from "./pages/Dashboard/Home";
import Income from "./pages/Dashboard/Income";
import Expense from "./pages/Dashboard/Expense";
import Transaction from "./pages/Dashboard/Transaction";
import Report from "./pages/Dashboard/Report"; // ✅ Make sure this path is correct
import Settings from "./pages/Dashboard/Settings";


import DashboardLayout from "./components/Layout/DashboardLayout";
import UserProvider from "./contexts/UserProvider";

const App = () => {
  return (
    <UserProvider>
      <Router>
        <Routes>
          {/* Root redirection based on auth status */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public Routes */}
          <Route path="/Login" element={<Login />} />
          <Route path="/SignUp" element={<SignUp />} />

          {/* Protected Dashboard Routes inside Layout */}
          <Route path="/" element={<DashboardLayout />}>
            <Route path="Dashboard" element={<Home />} />
            <Route path="Income" element={<Income />} />
            <Route path="Expense" element={<Expense />} />
            <Route path="Transaction" element={<Transaction />} />
            <Route path="Report" element={<Report />} /> {/* ✅ Ensure file exists */}
            <Route path="Settings" element={<Settings />} /> {/* ✅ Ensure file exists */}

          </Route>
        </Routes>
      </Router>
    </UserProvider>
  );
};

// Redirect based on auth
const RootRedirect = () => {
  const isAuthenticated = !!localStorage.getItem("token");
  return isAuthenticated ? (
    <Navigate to="/Dashboard" replace />
  ) : (
    <Navigate to="/Login" replace />
  );
};

export default App;
