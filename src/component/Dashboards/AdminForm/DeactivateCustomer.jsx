import React, { useState, useEffect } from 'react';
import './DeactivateCustomer.css';

const API_BASE_URL = 'http://localhost:5000';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
});

const DeactivateCustomer = ({ onBack }) => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState({});
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchCustomers = async () => {
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await fetch(`${API_BASE_URL}/api/customer/list`, {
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
      setCustomers(data.customers || []);
    } catch (err) {
      showMessage('error', `❌ Failed to load customers: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (customer) => {
      const newStatus = !customer.isActive;  // Use boolean instead of string

    setActionLoading(prev => ({ ...prev, [customer._id]: true }));
    setConfirmAction(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${customer._id}/toggle`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      setCustomers(prev =>
        prev.map(c => c._id === customer._id ? { ...c, isActive: newStatus } : c)
      );
      showMessage(
        newStatus ? 'success' : 'info',
        `${newStatus ? '✅' : '⛔'} ${customer.username} has been ${newStatus ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      showMessage('error', `❌ Failed to update ${customer.username}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [customer._id]: null }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <div className="dc-page">
        <div className="dc-spinner-wrap">
          <div className="dc-spinner"></div>
          <p>Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dc-page">
      <div className="dc-container">

        {/* Header */}
        <div className="dc-header">
          <div className="dc-header-text">
            <h2>⛔ Manage Customer Status</h2>
            <p>Activate or deactivate customer accounts</p>
          </div>
          <button className="dc-btn-back" onClick={onBack || (() => window.location.href = '/dashboard')}>
            ← Back
          </button>
        </div>

        {/* Message Bar */}
        {message.text && (
          <div className={`dc-message dc-message--${message.type}`}>
            {message.text}
            {message.type === 'error' && (
              <button className="dc-message-retry" onClick={fetchCustomers}>Retry</button>
            )}
          </div>
        )}

        {/* Confirm Dialog */}
        {confirmAction && (
          <div className="dc-overlay">
            <div className="dc-dialog">
              <div className="dc-dialog-icon">
                {!confirmAction.newStatus ? '⛔' : '✅'}
              </div>
              <h3>{!confirmAction.newStatus ? 'Deactivate Customer' : 'Activate Customer'}</h3>
              <p>
                Are you sure you want to{' '}
                <strong>{!confirmAction.newStatus ? 'deactivate' : 'activate'}</strong>{' '}
                <strong>{confirmAction.customer.username}</strong>?
                {!confirmAction.newStatus && ' They will lose access to their account.'}
              </p>
              <div className="dc-dialog-actions">
                <button className="dc-btn dc-btn--secondary" onClick={() => setConfirmAction(null)}>
                  Cancel
                </button>
                <button
                  className={`dc-btn ${!confirmAction.newStatus ? 'dc-btn--deactivate' : 'dc-btn--activate'}`}
                  onClick={() => handleToggleStatus(confirmAction.customer)}
                >
                  Yes, {!confirmAction.newStatus ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cards */}
        <div className="dc-scroll">
          {customers.length === 0 ? (
            <div className="dc-empty">
              <div className="dc-empty-icon">📭</div>
              <h3>No Customers Found</h3>
              <p>No customers have been registered yet.</p>
            </div>
          ) : (
            <div className="dc-grid">
              {customers.map((customer, index) => (
                <div
                  key={customer._id}
                  className={`dc-card ${customer.isActive ? '' : 'dc-card--inactive'}`}
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {/* Card Header */}
                  <div className="dc-card-header">
                    <div className={`dc-avatar ${!customer.isActive ? 'dc-avatar--inactive' : ''}`}>
                      {(customer.username || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="dc-card-info">
                      <h3>{customer.username || 'Unknown'}</h3>
                      <p>Customer</p>
                    </div>
                    <span className={`dc-badge ${customer.isActive ? 'dc-badge--active' : 'dc-badge--inactive'}`}>
                      {customer.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="dc-card-body">
                    <div className="dc-info-row">
                      <span className="dc-info-icon">📧</span>
                      <span className="dc-info-text">{customer.email}</span>
                    </div>
                    <div className="dc-info-row">
                      <span className="dc-info-icon">📱</span>
                      <span className="dc-info-text">{customer.contact || 'Not provided'}</span>
                    </div>
                    {customer.city && (
                      <div className="dc-info-row">
                        <span className="dc-info-icon">📍</span>
                        <span className="dc-info-text">{customer.city}</span>
                      </div>
                    )}
                    {customer.gender && (
                      <div className="dc-info-row">
                        <span className="dc-info-icon">🧍</span>
                        <span className="dc-info-text">{customer.gender}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Section */}
                  {expandedCards[customer._id] && (
                    <div className="dc-card-expanded">
                      <h4>📊 Account Details</h4>
                      <div className="dc-stats-grid">
                        <div className="dc-stat">
                          <span className="dc-stat-label">Joined</span>
                          <span className="dc-stat-value">{new Date(customer.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="dc-stat">
                          <span className="dc-stat-label">Orders</span>
                          <span className="dc-stat-value">{customer.ordersCount || 0}</span>
                        </div>
                        <div className="dc-stat">
                          <span className="dc-stat-label">Total Spent</span>
                          <span className="dc-stat-value">₹{customer.totalSpent?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="dc-stat">
                          <span className="dc-stat-label">Loyalty Points</span>
                          <span className="dc-stat-value">{customer.loyaltyPoints || 0}</span>
                        </div>
                        {customer.lastLogin && (
                          <div className="dc-stat dc-stat--full">
                            <span className="dc-stat-label">Last Login</span>
                            <span className="dc-stat-value">{new Date(customer.lastLogin).toLocaleString()}</span>
                          </div>
                        )}
                        <div className="dc-stat dc-stat--full">
                          <span className="dc-stat-label">Current Status</span>
                          <span className={`dc-stat-value ${customer.isActive ? 'dc-text--active' : 'dc-text--inactive'}`}>
                            {customer.isActive ? '🟢 Active' : '🔴 Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="dc-card-footer">
                    <button className="dc-btn-toggle-details" onClick={() => toggleExpand(customer._id)}>
                      {expandedCards[customer._id] ? '▲ Hide Details' : '▼ Show More'}
                    </button>
                    <button
                      className={`dc-btn ${customer.isActive ? 'dc-btn--deactivate' : 'dc-btn--activate'}`}
                      onClick={() => setConfirmAction({ customer, newStatus: !customer.isActive })}
                      disabled={!!actionLoading[customer._id]}
                    >
                      {actionLoading[customer._id] ? (
                        <><span className="dc-btn-spinner"></span> Processing...</>
                      ) : customer.isActive ? (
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

export default DeactivateCustomer;