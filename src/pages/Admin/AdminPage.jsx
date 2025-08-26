import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { usersAPI } from "../../services/apiClient";
import "./AdminPage.css";

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getAllUsers();
      setUsers(response.data.data || []);
    } catch (err) {
      setError("Failed to fetch users");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (isActive) => {
    return (
      <span className={`status-badge ${isActive ? "active" : "inactive"}`}>
        {isActive ? "Active" : "Inactive"}
      </span>
    );
  };

  // Check if user is admin
  if (user?.role !== "ADMIN") {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="access-denied">
            <h1>Access Denied</h1>
            <p>You don't have permission to access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Manage users and monitor system activity</p>
        </div>

        <div className="admin-content">
          <div className="admin-section">
            <div className="section-header">
              <h2>All Users</h2>
              <div className="section-actions">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={fetchUsers}
                  disabled={loading}
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>

            {error && (
              <div className="error-message">
                <i className="fas fa-exclamation-triangle"></i>
                {error}
              </div>
            )}

            {loading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading users...</p>
              </div>
            ) : (
              <div className="users-table-container">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Age</th>
                      <th>Gender</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="no-data">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user._id}>
                          <td className="user-name">
                            <div className="user-info">
                              <div className="user-avatar">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <span>{user.name}</span>
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <span
                              className={`role-badge ${user.role.toLowerCase()}`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td>{user.age || "N/A"}</td>
                          <td className="capitalize">{user.gender || "N/A"}</td>
                          <td>{getStatusBadge(user.isActive)}</td>
                          <td>
                            {user.lastLogin
                              ? formatDate(user.lastLogin)
                              : "Never"}
                          </td>
                          <td>{formatDate(user.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="users-summary">
              <div className="summary-stats">
                <div className="stat-card">
                  <div className="stat-number">{users.length}</div>
                  <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">
                    {users.filter((u) => u.isActive).length}
                  </div>
                  <div className="stat-label">Active Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">
                    {users.filter((u) => u.role === "ADMIN").length}
                  </div>
                  <div className="stat-label">Admin Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">
                    {
                      users.filter(
                        (u) =>
                          u.lastLogin &&
                          new Date(u.lastLogin) >
                            new Date(Date.now() - 24 * 60 * 60 * 1000)
                      ).length
                    }
                  </div>
                  <div className="stat-label">Active Today</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
