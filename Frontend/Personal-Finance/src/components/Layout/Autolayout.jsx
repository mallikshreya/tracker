import React from 'react';

const AutoLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="w-full bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-indigo-600">Finance Tracker</h1>
        <div className="text-sm text-gray-600">Hello, User</div>
      </header>

      {/* Page Content */}
      <main className="flex-1 p-6">
        <div className="bg-white rounded-xl shadow p-4 min-h-[400px]">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AutoLayout;
