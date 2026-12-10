import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { MdHub } from "react-icons/md";
import { useAuth } from "../../auth/AuthContext";
import "../navbar/Nav.css";

const Nav = () => {
  const { user, loading, sessionError, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      navigate("/");
    } catch (error) {
      setLogoutError("You were signed out on this device, but the server could not revoke the refresh session.");
      console.error("Could not revoke the refresh session:", error);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <NavLink className="navbar-brand" to="/" aria-label="Event Hub home">
          <MdHub aria-hidden="true" />
          <span>Event <strong>Hub</strong></span>
        </NavLink>

        <nav aria-label="Main navigation">
          <ul className="nav-menu">
            <li className="nav-item">
              <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/events" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Events</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/pricing" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Pricing</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Contact</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/upcoming" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Upcoming</NavLink>
            </li>
            {!loading && (
              user ? (
                <>
                  <li className="nav-item nav-user" title={user.email}>
                    <span className="nav-user-avatar" aria-hidden="true">
                      {(user.firstname || user.email || "U").charAt(0).toUpperCase()}
                    </span>
                    <span className="nav-user-name">{user.firstname || user.email}</span>
                  </li>
                  <li className="nav-item">
                    <button className="nav-action nav-action-secondary" type="button" onClick={handleLogout}>Sign out</button>
                  </li>
                </>
              ) : (
                <li className="nav-item">
                  <NavLink className="nav-action" to="/loginmodal">Sign in</NavLink>
                </li>
              )
            )}
          </ul>
        </nav>
      </div>
      {(logoutError || sessionError) && <p className="nav-error" role="alert">{logoutError || sessionError}</p>}
    </header>
  );
};

export default Nav;
