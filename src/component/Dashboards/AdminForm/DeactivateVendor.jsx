import React, { useState, useEffect } from 'react';
import './DeactivateVendor.css';

const API_BASE_URL = 'http://localhost:5000';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
});

const DeactivateVendor = ({ onBack }) => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState({});
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    fetchVendors();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchVendors = async () => {
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await fetch(`${API_BASE_URL}/api/vendor/list`, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      const data = await response.json();
      setVendors(data.vendors || []);
    } catch (err) {
      showMessage('error', `❌ Failed to load vendors: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (vendor) => {
    const newStatus = !vendor.isActive;
    const vendorLabel = vendor.username || vendor.email;

    setActionLoading(prev => ({ ...prev, [vendor._id]: true }));
    setConfirmAction(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${vendor._id}/toggle`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      setVendors(prev =>
        prev.map(v => v._id === vendor._id ? { ...v, isActive: newStatus } : v)
      );
      showMessage(
        newStatus === true ? 'success' : 'info',
        `${newStatus === true ? '✅' : '⛔'} ${vendorLabel} has been ${newStatus === true ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      showMessage('error', `❌ Failed to update ${vendorLabel}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [vendor._id]: null }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <div className="dv-page">
        <div className="dv-spinner-wrap">
          <div className="dv-spinner"></div>
          <p>Loading vendors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dv-page">
      <div className="dv-container">

        {/* Header */}
        <div className="dv-header">
          <div className="dv-header-text">
            <h2>⛔ Manage Vendor Status</h2>
            <p>Activate or deactivate vendor accounts</p>
          </div>
          <button className="dv-btn-back" onClick={onBack || (() => window.location.href = '/dashboard')}>
            ← Back
          </button>
        </div>

        {/* Message Bar */}
        {message.text && (
          <div className={`dv-message dv-message--${message.type}`}>
            {message.text}
            {message.type === 'error' && (
              <button className="dv-message-retry" onClick={fetchVendors}>Retry</button>
            )}
          </div>
        )}

        {/* Confirm Dialog */}
        {confirmAction && (
          <div className="dv-overlay">
            <div className="dv-dialog">
              <div className="dv-dialog-icon">
                {confirmAction.newStatus === false ? '⛔' : '✅'}
              </div>
              <h3>{confirmAction.newStatus === false ? 'Deactivate Vendor' : 'Activate Vendor'}</h3>
              <p>
                Are you sure you want to{' '}
                <strong>{confirmAction.newStatus === false ? 'deactivate' : 'activate'}</strong>{' '}
                <strong>{confirmAction.vendor.businessName || confirmAction.vendor.fullName}</strong>?
                {confirmAction.newStatus === false && ' They will lose access to their vendor account.'}
              </p>
              <div className="dv-dialog-actions">
                <button className="dv-btn dv-btn--secondary" onClick={() => setConfirmAction(null)}>
                  Cancel
                </button>
                <button
                  className={`dv-btn ${confirmAction.newStatus === false ? 'dv-btn--deactivate' : 'dv-btn--activate'}`}
                  onClick={() => handleToggleStatus(confirmAction.vendor)}
                >
                  Yes, {confirmAction.newStatus === false ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cards */}
        <div className="dv-scroll">
          {vendors.length === 0 ? (
            <div className="dv-empty">
              <div className="dv-empty-icon">📭</div>
              <h3>No Vendors Found</h3>
              <p>No vendors have been registered yet.</p>
            </div>
          ) : (
            <div className="dv-grid">
              {vendors.map((vendor, index) => (
                <div
                  key={vendor._id}
                  className={`dv-card ${vendor.isActive === false ? 'dv-card--inactive' : ''}`}
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {/* Card Header */}
                  <div className="dv-card-header">
                    <div className={`dv-avatar ${vendor.isActive === false ? 'dv-avatar--inactive' : ''}`}>
                      {(vendor.businessName || vendor.fullName)?.charAt(0).toUpperCase()}
                    </div>
                    <div className="dv-card-info">
                      <h3>{vendor.businessName || vendor.fullName}</h3>
                      <p>{vendor.businessCategory || 'Vendor'}</p>
                    </div>
                    <span className={`dv-badge dv-badge--${vendor.isActive ? 'active' : 'inactive'}`}>
                      {vendor.isActive === true ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="dv-card-body">
                    <div className="dv-info-row">
                      <span className="dv-info-icon">👤</span>
                      <span className="dv-info-text">{vendor.fullName}</span>
                    </div>
                    <div className="dv-info-row">
                      <span className="dv-info-icon">📧</span>
                      <span className="dv-info-text">{vendor.email}</span>
                    </div>
                    <div className="dv-info-row">
                      <span className="dv-info-icon">📱</span>
                      <span className="dv-info-text">{vendor.contactNumber}</span>
                    </div>
                    {vendor.city && (
                      <div className="dv-info-row">
                        <span className="dv-info-icon">📍</span>
                        <span className="dv-info-text">{vendor.city}, {vendor.state}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Section */}
                  {expandedCards[vendor.id] && (
                    <div className="dv-card-expanded">
                      <h4>📊 Account Details</h4>
                      <div className="dv-stats-grid">
                        <div className="dv-stat">
                          <span className="dv-stat-label">Joined</span>
                          <span className="dv-stat-value">{new Date(vendor.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="dv-stat">
                          <span className="dv-stat-label">Total VCards</span>
                          <span className="dv-stat-value">{vendor.vcardsCount || 0}</span>
                        </div>
                        {vendor.lastLogin && (
                          <div className="dv-stat dv-stat--full">
                            <span className="dv-stat-label">Last Login</span>
                            <span className="dv-stat-value">{new Date(vendor.lastLogin).toLocaleString()}</span>
                          </div>
                        )}
                        <div className="dv-stat dv-stat--full">
                          <span className="dv-stat-label">Current Status</span>
                          <span className={`dv-stat-value ${vendor.isActive === true ? 'dv-text--active' : 'dv-text--inactive'}`}>
                            {vendor.isActive === true ? '🟢 Active' : '🔴 Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="dv-card-footer">
                    <button className="dv-btn-toggle" onClick={() => toggleExpand(vendor.id)}>
                      {expandedCards[vendor.id] ? '▲ Hide Details' : '▼ Show More'}
                    </button>
                    <button
                      className={`dv-btn ${vendor.isActive === true ? 'dv-btn--deactivate' : 'dv-btn--activate'}`}
                      onClick={() => setConfirmAction({ vendor, newStatus: vendor.isActive === true ? false : true })}
                      disabled={!!actionLoading[vendor._id]}
                    >
                      {actionLoading[vendor.id] ? (
                        <><span className="dv-btn-spinner"></span> Processing...</>
                      ) : vendor.isActive === true ? (
                        <>⛔ Deactivate</>
                      ) : (
                        <>✅ Activate</>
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

export default DeactivateVendor;