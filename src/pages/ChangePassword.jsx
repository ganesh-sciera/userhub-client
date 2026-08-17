import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { validatePassword, runValidators } from '../utils/validation';
import toast from 'react-hot-toast';

export default function ChangePassword() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const isSelf = currentUser?.id === parseInt(id, 10);

  const [form, setForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Redirect non-self users
  if (!isSelf) {
    return (
      <div className="page-wrap">
        <div className="empty-state card mt-3">
          <h3>Access denied</h3>
          <p>You can only change your own password.</p>
        </div>
      </div>
    );
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(err => ({ ...err, [e.target.name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errs = runValidators({
      current_password: form.current_password ? '' : 'Current password is required',
      new_password: validatePassword(form.new_password),
    });

    if (form.new_password && form.confirm && form.new_password !== form.confirm) {
      errs.confirm = 'Passwords do not match';
    }
    if (!form.confirm) errs.confirm = 'Please confirm your new password';

    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await api.post(`/users/${id}/change-password`, {
        current_password: form.current_password,
        new_password: form.new_password,
      });
      toast.success('Password changed successfully!');
      navigate(`/profile/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="page-header" style={{ marginTop:'2rem' }}>
        <h1>Change Password</h1>
        <p>Choose a strong, unique password</p>
      </div>

      <div style={{ maxWidth:'480px' }}>
        <div className="card">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="current_password">Current password</label>
              <input
                id="current_password" name="current_password" type="password"
                autoComplete="current-password" placeholder="••••••••"
                value={form.current_password} onChange={handleChange}
                className={errors.current_password ? 'error' : ''}
              />
              {errors.current_password && <span className="field-error">{errors.current_password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="new_password">New password</label>
              <input
                id="new_password" name="new_password" type="password"
                autoComplete="new-password" placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.new_password} onChange={handleChange}
                className={errors.new_password ? 'error' : ''}
              />
              {errors.new_password && <span className="field-error">{errors.new_password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirm">Confirm new password</label>
              <input
                id="confirm" name="confirm" type="password"
                autoComplete="new-password" placeholder="••••••••"
                value={form.confirm} onChange={handleChange}
                className={errors.confirm ? 'error' : ''}
              />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>

            <div className="flex gap-1 mt-3">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <span className="spinner" /> : 'Update password'}
              </button>
              <Link to={`/profile/${id}`} className="btn btn-ghost">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
