import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Navbar({ username, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo"></span>
        <span className="navbar-title">Productivity Tracker</span>
      </div>

      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Today
        </NavLink>
        <NavLink to="/tasks" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Tasks
        </NavLink>
        <NavLink to="/habits" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Habits
        </NavLink>
        <NavLink to="/insights" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Insights
        </NavLink>
      </div>

      <div className="navbar-right">
        {username && <span className="navbar-user">{username}</span>}
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
