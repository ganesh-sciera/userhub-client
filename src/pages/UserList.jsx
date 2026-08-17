import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import Pagination from '../components/Pagination';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './UserList.css';

export default function UserList() {
  const { user: currentUser } = useAuth();

  const [users, setUsers]           = useState([]);
  const [pagination, setPagination] = useState({ page:1, totalPages:1, total:0 });
  const [search, setSearch]         = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading]       = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId]   = useState(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', {
        params: { page, limit: 10, search: debouncedSearch },
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => { fetchUsers(1); }, [fetchUsers]);

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <div className="page-wrap">
      <div className="page-header flex items-center justify-between" style={{ marginTop:'2rem' }}>
        <div>
          <h1>Manage Users</h1>
          <p>{pagination.total} total {pagination.total === 1 ? 'user' : 'users'}</p>
        </div>
      </div>

      <div className="card">
        <div className="userlist-toolbar">
          <input
            type="search"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth:'320px' }}
          />
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}>
            <div className="spinner" style={{ width:36, height:36, borderWidth:3 }} />
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <h3>No users found</h3>
            <p>Try a different search query.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-1">
                        <Avatar user={u} size="sm" />
                        <div>
                          <div style={{ fontWeight:600 }}>{u.name}</div>
                          {u.id === currentUser?.id && (
                            <div className="text-muted text-sm">You</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-muted">{u.email}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td className="text-muted text-sm">
                      {new Date(u.created_at).toLocaleDateString('en-US', { dateStyle:'medium' })}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Link to={`/profile/${u.id}`} className="btn btn-ghost btn-sm">View</Link>
                        <Link to={`/profile/${u.id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>

                        {confirmId === u.id ? (
                          <>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(u.id)}
                              disabled={deletingId === u.id}
                            >
                              {deletingId === u.id ? <span className="spinner" /> : 'Confirm'}
                            </button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmId(u.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onChange={p => fetchUsers(p)}
        />
      </div>
    </div>
  );
}
