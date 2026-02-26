import React, { useState, useEffect } from 'react';
import './ListingStyles.css';

const AdminListing = ({ onBack }) => {
  const [admins, setAdmins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setMessage({ type: 'error', text: 'No authentication token found' });
        setIsLoading(false);
        return;
      }

      // Try multiple endpoint variations (most likely first)
      const endpoints = [
        `${API_BASE_URL}/api/admin/admins`,
        `${API_BASE_URL}/api/auth/admin/admins`,
        `${API_BASE_URL}/api/admins`,
        `${API_BASE_URL}/api/users?role=admin`
      ];

      let response = null;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`);
          response = await fetch(endpoint, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            console.log(`Success with endpoint: ${endpoint}`);
            break;
          } else {
            console.warn(`Failed with ${endpoint}: ${response.status}`);
            lastError = response.status;
          }
        } catch (e) {
          console.warn(`Error trying ${endpoint}:`, e);
        }
      }

      if (!response || !response.ok) {
        setMessage({ 
          type: 'error', 
          text: `Failed to load admins. Backend endpoint not found. Please check API configuration.`
        });
        setAdmins([]);
        setIsLoading(false);
        return;
      }

      const data = await response.json();
      console.log('Admin data received:', data);
      
      // Handle various response formats
      let adminList = [];
      if (Array.isArray(data)) {
        adminList = data;
      } else if (data.admins && Array.isArray(data.admins)) {
        adminList = data.admins;
      } else if (data.data && Array.isArray(data.data)) {
        adminList = data.data;
      } else if (data.users && Array.isArray(data.users)) {
        // Filter for admin role if users endpoint is used
        adminList = data.users.filter(u => u.role === 'admin');
      }
      
      setAdmins(adminList);
      if (adminList.length === 0) {
        setMessage({ type: 'info', text: 'No admins found in the system' });
      } else {
        setMessage({ type: '', text: '' });
      }

    } catch (error) {
      console.error('Error fetching admins:', error);
      setMessage({ 
        type: 'error', 
        text: `Network error: ${error.message}. Make sure backend is running.`
      });
      setAdmins([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (adminId) => {
    setExpandedCards(prev => ({
      ...prev,
      [adminId]: !prev[adminId]
    }));
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = '/dashboard';
    }
  };

  if (isLoading) {
    return (
      <div className="listing-page-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading admins...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="listing-page-container">
      <div className="listing-container animate-fade-in">
        <div className="listing-header">
          <div className="header-content">
            <h2>👨‍💼 Admin Listing</h2>
            <p>All registered sub-admins</p>
          </div>
          <button 
            className="btn-back"
            onClick={handleBack}
            title="Back to Dashboard"
          >
            <span className="btn-icon">←</span>
            Back
          </button>
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{message.text}</span>
              {message.type === 'error' && (
                <button 
                  onClick={fetchAdmins}
                  style={{ 
                    marginLeft: '10px', 
                    padding: '5px 10px', 
                    backgroundColor: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        <div className="listing-scroll-container">
          {admins.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No Admins Found</h3>
              <p>No sub-admins have been added yet.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {admins.map((admin, index) => (
                <div
                  key={admin._id}
                  className="user-card animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Card Header */}
                  <div className="card-header">
                    <div className="user-avatar admin-avatar">
                      {(admin.username || admin.fullName || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">{admin.username || admin.fullName}</h3>
                      <p className="user-role">{admin.role || 'Sub Admin'}</p>
                    </div>
                    <span className={`status-badge ${admin.isActive ? 'active' : 'inactive'}`}>
                      {admin.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body - Basic Info */}
                  <div className="card-body">
                    <div className="info-item">
                      <span className="info-icon">📧</span>
                      <span className="info-text">{admin.email}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-icon">📱</span>
                      <span className="info-text">{admin.contact || 'Not provided'}</span>
                    </div>
                    {admin.department && (
                      <div className="info-item">
                        <span className="info-icon">🏢</span>
                        <span className="info-text">{admin.department}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Details */}
                  {expandedCards[admin._id] && (
                    <div className="card-expanded animate-slide-down">
                      <div className="expanded-section">
                        <h4>🔐 Permissions</h4>
                        <div className="permissions-list">
                          {admin.permissions?.manageAdmins && (
                            <span className="permission-tag">✓ Manage Admins</span>
                          )}
                          {admin.permissions?.manageVendors && (
                            <span className="permission-tag">✓ Manage Vendors</span>
                          )}
                          {admin.permissions?.manageCustomers && (
                            <span className="permission-tag">✓ Manage Customers</span>
                          )}
                          {admin.permissions?.viewReports && (
                            <span className="permission-tag">✓ View Reports</span>
                          )}
                          {admin.permissions?.systemSettings && (
                            <span className="permission-tag">✓ System Settings</span>
                          )}
                          {!admin.permissions || Object.values(admin.permissions).every(p => !p) && (
                            <span className="no-permissions">No permissions assigned</span>
                          )}
                        </div>
                      </div>

                      <div className="expanded-section">
                        <h4>📊 Activity</h4>
                        <div className="activity-info">
                          <div className="activity-item">
                            <span className="activity-label">Joined:</span>
                            <span className="activity-value">
                              {new Date(admin.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Last Active:</span>
                            <span className="activity-value">
                              {admin.lastActive 
                                ? new Date(admin.lastActive).toLocaleString()
                                : 'Never'
                              }
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Total Logins:</span>
                            <span className="activity-value">{admin.loginCount || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="card-footer">
                    <button
                      className="btn-show-more"
                      onClick={() => toggleExpand(admin._id)}
                    >
                      {expandedCards[admin._id] ? (
                        <>
                          <span className="btn-icon">▲</span>
                          Hide Details
                        </>
                      ) : (
                        <>
                          <span className="btn-icon">▼</span>
                          Show More
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminListing;