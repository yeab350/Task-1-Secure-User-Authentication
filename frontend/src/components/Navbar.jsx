import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const name = localStorage.getItem("name");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    navigate("/login");
  };

  const brandLink = (
    <div className="navbar-brand">
      <Link to={token ? "/dashboard" : "/login"}>AuthApp</Link>
    </div>
  );

  return (
    <nav className="navbar" aria-label="Primary">
      {token ? (
        <div className="navbar-content navbar-content-authenticated">
          <div className="navbar-side" aria-live="polite">
            <span className="navbar-user">{name || "Logged in"}</span>
          </div>
          {brandLink}
          <div className="navbar-side navbar-side--end">
            <button onClick={handleLogout} className="navbar-button">
              Logout
            </button>
          </div>
        </div>
      ) : (
        <div className="navbar-content">
          {brandLink}
          <div className="navbar-links">
            <Link to="/login" className="navbar-link">Login</Link>
            <Link to="/register" className="navbar-link">Register</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;