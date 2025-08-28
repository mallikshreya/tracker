// src/components/Layout/Navbar.jsx
import React, { useContext } from "react";
import { FaBars, FaUserCircle } from "react-icons/fa";
import { UserContext } from "../../contexts/UserContexts";

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(UserContext);

  return (
    <nav className="bg-white shadow-md p-4 flex items-center justify-between">
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="text-gray-600 md:hidden focus:outline-none"
        aria-label="Toggle Sidebar"
      >
        <FaBars size={24} />
      </button>

      {/* Placeholder to center the title/logo if you have one */}
      <div className="flex-1 text-center md:text-left">
        {/* You could put a logo or app name here */}
      </div>

      {/* User info */}
      {user?.name && (
        <div className="flex items-center gap-2 text-gray-700">
          <FaUserCircle size={20} />
          <span className="font-medium">{user.name}</span>
        </div>
      )}
    </nav>
  );
};

export default Navbar;


