import React from "react";
import { useAuth } from "../../context/AuthContext";
import ProfessorDashboard from "./ProfessorDashboard";
import StudentDashboard from "./StudentDashboard";
import AdminDashboard from "./AdminDashboard";
import "./Dashboard.scss";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  console.log("Current user in Dashboard :", user);

  // Check if user should see admin dashboard
  const showAdminDashboard = user.role === "Admin";

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <h1>Welcome , {user.fullName} !</h1>
        <p className="dashboard__role">Role : {user.role}</p>
      </div>

      <div className="dashboard__content">
        {showAdminDashboard ? (
          <AdminDashboard />
        ) : user.role === "Professor" ? (
          <ProfessorDashboard />
        ) : (
          <StudentDashboard />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
