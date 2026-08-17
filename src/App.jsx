import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login            from './pages/Login';
import Register         from './pages/Register';
import Dashboard        from './pages/Dashboard';
import Profile          from './pages/Profile';
import EditProfile      from './pages/EditProfile';
import ChangePassword   from './pages/ChangePassword';
import UserList         from './pages/UserList';
import Analytics        from './pages/Analytics';
import RoleManagement   from './pages/RoleManagement';
import AuditLog         from './pages/AuditLog';
import Settings         from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — any authenticated user */}
        <Route path="/dashboard"              element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile/:id"            element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/profile/:id/edit"       element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/profile/:id/password"   element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
        <Route path="/settings"               element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Protected — admin only */}
        <Route path="/users"            element={<AdminRoute><UserList /></AdminRoute>} />
        <Route path="/analytics"        element={<AdminRoute><Analytics /></AdminRoute>} />
        <Route path="/role-management"  element={<AdminRoute><RoleManagement /></AdminRoute>} />
        <Route path="/audit-log"        element={<AdminRoute><AuditLog /></AdminRoute>} />

        {/* Fallback */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}
