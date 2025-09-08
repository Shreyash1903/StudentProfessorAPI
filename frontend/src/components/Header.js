import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Header.scss";

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo">
          Student Professor Management
        </Link>

        <nav className="header__nav">
          {isAuthenticated ? (
            <div className="header__user-section">
              <span className="header__user-info">
                Welcome , {user?.fullName} ({user?.role})
              </span>
              {user?.role === "Admin" && (
                <Link to="/admin" className="header__admin-link">
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="header__logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <div className="header__auth-links">
              <Link to="/login" className="header__link">
                Login
              </Link>
              <Link to="/register" className="header__link">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
