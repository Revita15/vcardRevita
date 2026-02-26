import React, { useState, useEffect } from 'react';
import './AddVendor.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
});

const AddVendor = ({ onBack }) => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    fetchPendingVendors();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchPendingVendors = async () => {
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
      showMessage('error', `❌ Failed to load pending vendors: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (vendorId, vendorName) => {
    setActionLoading(prev => ({ ...prev, [vendorId]: 'approving' }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${vendorId}`, {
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

      setVendors(prev => prev.filter(v => v._id !== vendorId));
      showMessage('success', `✅ ${vendorName} has been approved successfully!`);
    } catch (err) {
      showMessage('error', `❌ Failed to approve ${vendorName}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [vendorId]: null }));
    }
  };

  const handleReject = async (vendorId, vendorName) => {
    setActionLoading(prev => ({ ...prev, [vendorId]: 'rejecting' }));
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${vendorId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: 'rejected' }),
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      setVendors(prev => prev.filter(v => v._id !== vendorId));
      showMessage('info', `ℹ️ ${vendorName} has been rejected.`);
    } catch (err) {
      showMessage('error', `❌ Failed to reject ${vendorName}: ${err.message}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [vendorId]: null }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <div className="av-page">
        <div className="av-spinner-wrap">
          <div className="av-spinner"></div>
          <p>Loading pending vendors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="av-page">
      <div className="av-container">

        {/* Header */}
        <div className="av-header">
          <div className="av-header-text">
            <h2>🏪 Approve Vendors</h2>
            <p>Review and approve pending vendor registrations ({vendors.length} pending)</p>
          </div>
          <button className="av-btn-back" onClick={onBack || (() => window.location.href = '/dashboard')}>
            ← Back
          </button>
        </div>

        {/* Message Bar */}
        {message.text && (
          <div className={`av-message av-message--${message.type}`}>
            {message.text}
            {message.type === 'error' && (
              <button className="av-message-retry" onClick={fetchPendingVendors}>Retry</button>
            )}
          </div>
        )}

        {/* Cards */}
        <div className="av-scroll">
          {vendors.length === 0 ? (
            <div className="av-empty">
              <div className="av-empty-icon">🎉</div>
              <h3>All Caught Up!</h3>
              <p>No pending vendor approvals at the moment.</p>
            </div>
          ) : (
            <div className="av-grid">
              {vendors.map((vendor, index) => (
                <div
                  key={vendor._id}
                  className="av-card"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {/* Card Header */}
                  <div className="av-card-header">
                    <div className="av-avatar">
                      {(vendor.businessName || vendor.fullName)?.toUpperCase()}
                    </div>
                    <div className="av-card-info">
                      <h3>{vendor.businessName || vendor.fullName}</h3>
                      <p>{vendor.businessCategory || 'Vendor'}</p>
                    </div>
                    <span className="av-badge av-badge--pending">⏳ Pending</span>
                  </div>

                  {/* Card Body */}
                  <div className="av-card-body">
                    <div className="av-info-row">
                      <span className="av-info-icon">👤</span>
                      <span className="av-info-text">{vendor.fullName}</span>
                    </div>
                    <div className="av-info-row">
                      <span className="av-info-icon">📧</span>
                      <span className="av-info-text">{vendor.email}</span>
                    </div>
                    <div className="av-info-row">
                      <span className="av-info-icon">📱</span>
                      <span className="av-info-text">{vendor.contactNumber}</span>
                    </div>
                    {vendor.city && (
                      <div className="av-info-row">
                        <span className="av-info-icon">📍</span>
                        <span className="av-info-text">{vendor.city}, {vendor.state}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Section */}
                  {expandedCards[vendor._id] && (
                    <div className="av-card-expanded">
                      <h4>🏢 Business Details</h4>
                      <div className="av-details-grid">
                        {vendor.shopAddress && (
                          <div className="av-detail av-detail--full">
                            <span className="av-detail-label">Address</span>
                            <span className="av-detail-value">{vendor.shopAddress}</span>
                          </div>
                        )}
                        {vendor.pincode && (
                          <div className="av-detail">
                            <span className="av-detail-label">Pincode</span>
                            <span className="av-detail-value">{vendor.pincode}</span>
                          </div>
                        )}
                        {vendor.yearsOfExperience && (
                          <div className="av-detail">
                            <span className="av-detail-label">Experience</span>
                            <span className="av-detail-value">{vendor.yearsOfExperience} years</span>
                          </div>
                        )}
                        {vendor.websiteUrl && (
                          <div className="av-detail av-detail--full">
                            <span className="av-detail-label">Website</span>
                            <a
                              className="av-detail-value av-link"
                              href={vendor.websiteUrl.startsWith('http') ? vendor.websiteUrl : `https://${vendor.websiteUrl}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {vendor.websiteUrl}
                            </a>
                          </div>
                        )}
                        {vendor.whatsappNumber && (
                          <div className="av-detail">
                            <span className="av-detail-label">WhatsApp</span>
                            <span className="av-detail-value">{vendor.whatsappNumber}</span>
                          </div>
                        )}
                        {vendor.instagram && (
                          <div className="av-detail">
                            <span className="av-detail-label">Instagram</span>
                            <span className="av-detail-value">{vendor.instagram}</span>
                          </div>
                        )}
                        <div className="av-detail av-detail--full">
                          <span className="av-detail-label">Applied</span>
                          <span className="av-detail-value">{new Date(vendor.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="av-card-footer">
                    <button className="av-btn-toggle" onClick={() => toggleExpand(vendor._id)}>
                      {expandedCards[vendor._id] ? '▲ Hide Details' : '▼ Show More'}
                    </button>
                    <div className="av-actions">
                      <button
                        className="av-btn av-btn--approve"
                        onClick={() => handleApprove(vendor._id, vendor.businessName || vendor.fullName)}
                        disabled={!!actionLoading[vendor._id]}
                      >
                        {actionLoading[vendor._id] === 'approving' ? (
                          <><span className="av-btn-spinner"></span> Approving...</>
                        ) : (
                          <>✓ Approve</>
                        )}
                      </button>
                      <button
                        className="av-btn av-btn--reject"
                        onClick={() => handleReject(vendor._id, vendor.businessName || vendor.fullName)}
                        disabled={!!actionLoading[vendor._id]}
                      >
                        {actionLoading[vendor._id] === 'rejecting' ? (
                          <><span className="av-btn-spinner"></span> Rejecting...</>
                        ) : (
                          <>✕ Reject</>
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

export default AddVendor;