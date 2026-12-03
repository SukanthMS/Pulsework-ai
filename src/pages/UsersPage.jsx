import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

// Admin-only page for viewing users and switching roles (admin vs member)
function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchUsers() {
      try {
        setIsLoading(true);
        const data = await apiRequest('/users');
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUsers();
  }, []);

  async function handleRoleChange(userId, nextRole) {
    try {
      setError('');
      const updated = await apiRequest(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((item) => (item._id === userId ? updated : item))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteUser(userId) {
    try {
      setError('');
      await apiRequest(`/users/${userId}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((item) => item._id !== userId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2 className="section-heading">User Management (Admin)</h2>
      <p className="page-subtitle">
        Manage workspace members and assign admin or member roles.
      </p>

      {isLoading && <p className="status-message">Loading users...</p>}

      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      {!isLoading && users.length > 0 && (
        <div className="user-list">
          {users.map((item) => {
            const isSelf = item._id === currentUser?._id;
            return (
              <div key={item._id} className="user-row-card">
                <div>
                  <p className="task-title">
                    {item.name} {isSelf && <span className="task-due-date">(You)</span>}
                  </p>
                  <p className="task-description">{item.email}</p>
                </div>

                <div className="user-row-actions">
                  <select
                    aria-label={`Role for ${item.name}`}
                    value={item.role}
                    onChange={(e) => handleRoleChange(item._id, e.target.value)}
                    disabled={isSelf}
                  >
                    <option value="member">member</option>
                    <option value="admin">admin</option>
                  </select>

                  {!isSelf && (
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDeleteUser(item._id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default UsersPage;
