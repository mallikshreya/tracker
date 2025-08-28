import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import SideMenu from "./Sidemenu";
import Navbar from "./Navbar";
import { useUserAuth } from "../../hooks/useUserAuth"; // Adjust path as needed

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Call your user auth hook to fetch user info and handle auth state
  useUserAuth();

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar for desktop */}
      <div className="hidden md:block">
        <SideMenu />
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        >
          <div
            className="absolute left-0 top-0 h-full w-64 bg-indigo-600 z-50"
            onClick={(e) => e.stopPropagation()} // prevent closing sidebar when clicking inside
          >
            <SideMenu closeSidebar={toggleSidebar} />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        <Navbar toggleSidebar={toggleSidebar} />
        <main className="p-6 overflow-auto flex-1">
          <Outlet /> {/* Render nested routes here */}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
