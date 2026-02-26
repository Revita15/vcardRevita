import React, { useState, useEffect } from 'react';
import './ListingStyles.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
}); 

const AddCustomer = ({ onBack }) => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    fetchPendingCustomers();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchPendingCustomers = async () => {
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
      showMessage('error', `❌ Failed to load pending customers: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (customerId, customerName) => {
    setActionLoading(prev => ({ ...prev, [customerId]: 'approving' }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${customerId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isActive: true }),
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      setCustomers(prev => prev.filter(c => c._id !== customerId));
      showMessage('success', `✅ ${customerName} has been approved successfully!`);
    } catch (err) {
      showMessage('error', `❌ Failed to approve ${customerName}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [customerId]: null }));
    }
  };

  const handleReject = async (customerId, customerName) => {
    setActionLoading(prev => ({ ...prev, [customerId]: 'rejecting' }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${customerId}`, {
        method: 'DELETE',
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

      setCustomers(prev => prev.filter(c => c._id !== customerId));
      showMessage('info', `ℹ️ ${customerName} has been rejected.`);
    } catch (err) {
      showMessage('error', `❌ Failed to reject ${customerName}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [customerId]: null }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <div className="listing-page-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading pending customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="listing-page-container">
      <div className="listing-container animate-fade-in">
        <div className="listing-header">
          <div className="header-content">
            <h2>👥 Approve Customers</h2>
            <p>Review and approve pending customer registrations ({customers.length} pending)</p>
          </div>
          <button className="btn-back" onClick={onBack || (() => window.location.href = '/dashboard')}>
            <span className="btn-icon">←</span> Back
          </button>
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            {message.text}
            {message.type === 'error' && (
              <button
                onClick={fetchPendingCustomers}
                style={{ marginLeft: '12px', fontSize: '0.85rem', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
              >
                Retry
              </button>
            )}
          </div>
        )}

        <div className="listing-scroll-container">
          {customers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎉</div>
              <h3>All Caught Up!</h3>
              <p>No pending customer approvals at the moment.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {customers.map((customer, index) => (
                <div
                  key={customer._id}
                  className="user-card animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="card-header">
                    <div className="user-avatar customer-avatar">
                      {(customer.username || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">{customer.username || 'Unknown'}</h3>
                      <p className="user-role">Customer</p>
                    </div>
                    <span className="status-badge pending">⏳ Pending</span>
                  </div>

                  <div className="card-body">
                    <div className="info-item">
                      <span className="info-icon">📧</span>
                      <span className="info-text">{customer.email}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-icon">📱</span>
                      <span className="info-text">{customer.contact || 'Not provided'}</span>
                    </div>
                    {customer.city && (
                      <div className="info-item">
                        <span className="info-icon">📍</span>
                        <span className="info-text">{customer.city}</span>
                      </div>
                    )}
                    {customer.gender && (
                      <div className="info-item">
                        <span className="info-icon">🧍</span>
                        <span className="info-text">{customer.gender}</span>
                      </div>
                    )}
                  </div>

                  {expandedCards[customer._id] && (
                    <div className="card-expanded animate-slide-down">
                      <div className="expanded-section">
                        <h4>👤 Personal Information</h4>
                        <div className="activity-info">
                          {customer.dateOfBirth && (
                            <div className="activity-item">
                              <span className="activity-label">Date of Birth:</span>
                              <span className="activity-value">{new Date(customer.dateOfBirth).toLocaleDateString()}</span>
                            </div>
                          )}
                          {customer.address && (
                            <div className="activity-item full-width">
                              <span className="activity-label">Address:</span>
                              <span className="activity-value">{customer.address}</span>
                            </div>
                          )}
                          {customer.pincode && (
                            <div className="activity-item">
                              <span className="activity-label">Pincode:</span>
                              <span className="activity-value">{customer.pincode}</span>
                            </div>
                          )}
                          <div className="activity-item">
                            <span className="activity-label">Applied:</span>
                            <span className="activity-value">{new Date(customer.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="card-footer">
                    <button className="btn-show-more" onClick={() => toggleExpand(customer._id)}>
                      <span className="btn-icon">{expandedCards[customer._id] ? '▲' : '▼'}</span>
                      {expandedCards[customer._id] ? 'Hide Details' : 'Show More'}
                    </button>
                    <div className="action-buttons">
                      <button
                        className="btn-approve"
                        onClick={() => handleApprove(customer._id, customer.username)}
                        disabled={!!actionLoading[customer._id]}
                      >
                        {actionLoading[customer._id] === 'approving' ? (
                          <><span className="btn-spinner-sm"></span> Approving...</>
                        ) : (
                          <><span className="btn-icon">✓</span> Approve</>
                        )}
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => handleReject(customer._id, customer.username)}
                        disabled={!!actionLoading[customer._id]}
                      >
                        {actionLoading[customer._id] === 'rejecting' ? (
                          <><span className="btn-spinner-sm"></span> Rejecting...</>
                        ) : (
                          <><span className="btn-icon">✕</span> Reject</>
                        )}
                      </button>
                    </div>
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

export default AddCustomer;