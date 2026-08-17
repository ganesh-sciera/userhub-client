import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './Profile.css';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isSelf = currentUser?.id === parseInt(id, 10);
  const isAdmin = currentUser?.role === 'admin';
  const canEdit = isSelf || isAdmin;

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${id}`)
      .then(({ data }) => setProfile(data.user))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/users/${id}`);
      toast.success('Account deleted');
      if (isSelf) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
      } else {
        navigate('/users', { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return (
      <div className="page-wrap" style={{ display:'flex', justifyContent:'center', paddingTop:'6rem' }}>
        <div className="spinner" style={{ width:40, height:40, borderWidth:3 }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-wrap">
        <div className="empty-state card mt-3">
          <h3>User not found</h3>
          <p>This user may have been deleted or does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <div className="profile-header card">
        <Avatar user={profile} size="xl" />
        <div className="profile-info">
          <div className="flex items-center gap-1" style={{ flexWrap:'wrap' }}>
            <h1>{profile.name}</h1>
            <span className={`badge badge-${profile.role}`}>{profile.role}</span>
          </div>
          <p className="text-muted">{profile.email}</p>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        </div>

        {canEdit && (
          <div className="profile-actions">
            <Link to={`/profile/${id}/edit`} className="btn btn-primary btn-sm">
              Edit Profile
            </Link>
            {isSelf && (
              <Link to={`/profile/${id}/password`} className="btn btn-ghost btn-sm">
                Change Password
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="profile-details card">
        <h2>Account details</h2>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Full name</span>
            <span>{profile.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span>{profile.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Role</span>
            <span className={`badge badge-${profile.role}`}>{profile.role}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Member since</span>
            <span>{new Date(profile.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Last updated</span>
            <span>{new Date(profile.updated_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
          </div>
          {profile.bio && (
            <div className="detail-item detail-full">
              <span className="detail-label">Bio</span>
              <span>{profile.bio}</span>
            </div>
          )}
        </div>
      </div>

      {canEdit && (
        <div className="danger-zone card">
          <h2>Danger zone</h2>
          <p className="text-muted">
            {isSelf ? 'Permanently delete your account and all associated data.' : 'Permanently remove this user account.'}
          </p>
          {confirmDelete ? (
            <div className="flex gap-1 mt-2">
              <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={deleting}>
                {deleting ? <span className="spinner" /> : 'Yes, delete'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="btn btn-danger btn-sm mt-2" onClick={() => setConfirmDelete(true)}>
              Delete account
            </button>
          )}
        </div>
      )}
    </div>
  );
}
