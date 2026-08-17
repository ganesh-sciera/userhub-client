import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Role',    value: user.role === 'admin' ? 'Administrator' : 'Standard User', icon: '🛡️' },
    { label: 'Member since', value: new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), icon: '📅' },
    { label: 'Email',   value: user.email, icon: '✉️' },
  ];

  const quickLinks = [
    { label: 'Edit Profile',     to: `/profile/${user.id}/edit`,  desc: 'Update your name, bio, and avatar', icon: '✏️' },
    { label: 'Change Password',  to: `/profile/${user.id}/password`, desc: 'Keep your account secure',        icon: '🔒' },
    ...(user.role === 'admin'
      ? [{ label: 'Manage Users', to: '/users', desc: 'View, edit, and remove user accounts', icon: '👥' }]
      : []),
  ];

  return (
    <div className="page-wrap">
      <div className="dashboard-hero card">
        <Avatar user={user} size="xl" />
        <div>
          <h1>Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted">
            {user.bio || 'No bio yet — '}
            {!user.bio && <Link to={`/profile/${user.id}/edit`} style={{ color: 'var(--primary-h)' }}>add one</Link>}
          </p>
        </div>
      </div>

      <div className="dashboard-stats">
        {stats.map(s => (
          <div key={s.label} className="stat-card card">
            <span className="stat-icon">{s.icon}</span>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="section-title">Quick actions</h2>
      <div className="quick-links">
        {quickLinks.map(l => (
          <Link key={l.to} to={l.to} className="quick-link card">
            <span className="quick-link-icon">{l.icon}</span>
            <div>
              <div className="quick-link-label">{l.label}</div>
              <div className="quick-link-desc">{l.desc}</div>
            </div>
            <span className="quick-link-arrow">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
