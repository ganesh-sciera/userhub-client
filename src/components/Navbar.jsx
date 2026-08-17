import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon">⬡</span>
          <span>UserHub</span>
        </Link>

        <ul className="navbar-links">
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
              Dashboard
            </NavLink>
          </li>

          {user.role === 'admin' && (
            <>
              <li>
                <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
                  Manage Users
                </NavLink>
              </li>
              <li>
                <NavLink to="/analytics" className={({ isActive }) => isActive ? 'active' : ''}>
                  Analytics
                </NavLink>
              </li>
              <li>
                <NavLink to="/role-management" className={({ isActive }) => isActive ? 'active' : ''}>
                  Roles
                </NavLink>
              </li>
              <li>
                <NavLink to="/audit-log" className={({ isActive }) => isActive ? 'active' : ''}>
                  Audit Log
                </NavLink>
              </li>
            </>
          )}

          <li>
            <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
              Settings
            </NavLink>
          </li>
        </ul>

        <div className="navbar-user" onClick={() => setMenuOpen(o => !o)}>
          <Avatar user={user} size="sm" />
          <span className="navbar-username">{user.name}</span>
          <span className="navbar-chevron">{menuOpen ? '▲' : '▼'}</span>

          {menuOpen && (
            <div className="navbar-dropdown">
              <Link to={`/profile/${user.id}`} onClick={() => setMenuOpen(false)}>
                View Profile
              </Link>
              <Link to={`/profile/${user.id}/edit`} onClick={() => setMenuOpen(false)}>
                Edit Profile
              </Link>
              <Link to="/settings" onClick={() => setMenuOpen(false)}>
                Settings
              </Link>
              <hr />
              <button onClick={handleLogout}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
