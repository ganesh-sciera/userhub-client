import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { validateName, validateBio, validateAvatarUrl, runValidators } from '../utils/validation';
import toast from 'react-hot-toast';

export default function EditProfile() {
  const { id } = useParams();
  const { user: currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', bio: '', avatar_url: '', role: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const isSelf  = currentUser?.id === parseInt(id, 10);

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(({ data }) => {
        const u = data.user;
        setForm({ name: u.name, bio: u.bio || '', avatar_url: u.avatar_url || '', role: u.role });
      })
      .catch(() => toast.error('Failed to load user'))
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(err => ({ ...err, [e.target.name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = runValidators({
      name:       validateName(form.name),
      bio:        validateBio(form.bio),
      avatar_url: validateAvatarUrl(form.avatar_url),
    });
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await api.patch(`/users/${id}`, form);
      if (isSelf) await refreshUser();
      toast.success('Profile updated!');
      navigate(`/profile/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="page-wrap" style={{ display:'flex', justifyContent:'center', paddingTop:'6rem' }}>
        <div className="spinner" style={{ width:40, height:40, borderWidth:3 }} />
      </div>
    );
  }

  const previewUser = { ...form };

  return (
    <div className="page-wrap">
      <div className="page-header" style={{ marginTop: '2rem' }}>
        <h1>Edit Profile</h1>
        <p>Update your personal information</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'1.5rem', alignItems:'start' }}>
        <div className="card">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input
                id="name" name="name" type="text"
                value={form.name} onChange={handleChange}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio" name="bio"
                placeholder="Tell people a little about yourself…"
                value={form.bio} onChange={handleChange}
                className={errors.bio ? 'error' : ''}
              />
              <span className="text-muted text-sm">{form.bio.length}/500</span>
              {errors.bio && <span className="field-error">{errors.bio}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="avatar_url">Avatar URL</label>
              <input
                id="avatar_url" name="avatar_url" type="url"
                placeholder="https://example.com/avatar.jpg"
                value={form.avatar_url} onChange={handleChange}
                className={errors.avatar_url ? 'error' : ''}
              />
              {errors.avatar_url && <span className="field-error">{errors.avatar_url}</span>}
            </div>

            {isAdmin && !isSelf && (
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select id="role" name="role" value={form.role} onChange={handleChange}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <div className="flex gap-1 mt-3">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <span className="spinner" /> : 'Save changes'}
              </button>
              <Link to={`/profile/${id}`} className="btn btn-ghost">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        <div className="card" style={{ textAlign:'center' }}>
          <p className="text-muted text-sm mb-2" style={{ marginBottom:'.75rem' }}>Preview</p>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'.75rem' }}>
            <Avatar user={previewUser} size="xl" />
            <div>
              <div className="font-bold">{form.name || 'Your name'}</div>
              {form.bio && <p className="text-muted text-sm" style={{ marginTop:'.4rem', maxWidth:'220px', textAlign:'center' }}>{form.bio}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
