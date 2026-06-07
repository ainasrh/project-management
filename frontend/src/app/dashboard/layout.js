"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "../components/ProtectedRoute";
import Sidebar from "../components/Sidebar";
import { getCurrentUser } from "../lib/api";

export default function DashboardLayout({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, []);

  return (
    <ProtectedRoute>
      <div className="dashboard-layout">
        <Sidebar currentUser={currentUser} />
        <main className="main-content">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
