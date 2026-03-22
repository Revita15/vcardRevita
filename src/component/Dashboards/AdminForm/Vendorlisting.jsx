import React, { useState, useEffect } from 'react';
import './ListingStyles.css';

const VendorListing = ({ onBack }) => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/vendor/list', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setVendors(data.vendors || []);
      } else {
        setMessage({ type: 'error', text: 'Failed to load vendors' });
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (vendorId) => {
    setExpandedCards(prev => ({
      ...prev,
      [vendorId]: !prev[vendorId]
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
          <p>Loading vendors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="listing-page-container">
      <div className="listing-container animate-fade-in">
        <div className="listing-header">
          <div className="header-content">
            <h2>🏪 Vendor Listing</h2>
            <p>All registered vendors</p>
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
            {message.text}
          </div>
        )}

        <div className="listing-scroll-container">
          {vendors.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No Vendors Found</h3>
              <p>No vendors have been added yet.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {vendors.map((vendor, index) => (
                <div
                  key={vendor._id}
                  className="user-card animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Card Header */}
                  <div className="card-header">
                    <div className="user-avatar vendor-avatar">
                      {(vendor.username || 'V').charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">{vendor.username || 'Unknown'}</h3>
                      <p className="user-role">Vendor</p>
                    </div>
                    <span className={`status-badge ${vendor.isActive ? 'active' : 'inactive'}`}>
                      {vendor.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body - Basic Info */}
                  <div className="card-body">
                    <div className="info-item">
                      <span className="info-icon">👤</span>
                      <span className="info-text">{vendor.username || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-icon">📧</span>
                      <span className="info-text">{vendor.email}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-icon">📱</span>
                      <span className="info-text">{vendor.contact || 'Not provided'}</span>
                    </div>
                    {vendor.city && (
                      <div className="info-item">
                        <span className="info-icon">📍</span>
                        <span className="info-text">{vendor.city}{vendor.state ? `, ${vendor.state}` : ''}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Details */}
                  {expandedCards[vendor._id] && (
                    <div className="card-expanded animate-slide-down">
                      {/* <div className="expanded-section">
                        <h4>🏢 Business Details</h4>
                        <div className="activity-info">
                          {vendor.businessTagline && (
                            <div className="activity-item full-width">
                              <span className="activity-label">Tagline:</span>
                              <span className="activity-value">{vendor.businessTagline}</span>
                            </div>
                          )}
                          {vendor.yearsOfExperience && (
                            <div className="activity-item">
                              <span className="activity-label">Experience:</span>
                              <span className="activity-value">{vendor.yearsOfExperience} years</span>
                            </div>
                          )}
                          {vendor.shopAddress && (
                            <div className="activity-item full-width">
                              <span className="activity-label">Address:</span>
                              <span className="activity-value">{vendor.shopAddress}</span>
                            </div>
                          )}
                          {vendor.pincode && (
                            <div className="activity-item">
                              <span className="activity-label">Pincode:</span>
                              <span className="activity-value">{vendor.pincode}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="expanded-section">
                        <h4>🌐 Contact & Social</h4>
                        <div className="activity-info">
                          {vendor.alternatePhone && (
                            <div className="activity-item">
                              <span className="activity-label">Alt Phone:</span>
                              <span className="activity-value">{vendor.alternatePhone}</span>
                            </div>
                          )}
                          {vendor.whatsappNumber && (
                            <div className="activity-item">
                              <span className="activity-label">WhatsApp:</span>
                              <span className="activity-value">{vendor.whatsappNumber}</span>
                            </div>
                          )}
                          {vendor.websiteUrl && (
                            <div className="activity-item full-width">
                              <span className="activity-label">Website:</span>
                              <span className="activity-value link-text">{vendor.websiteUrl}</span>
                            </div>
                          )}
                          {vendor.instagram && (
                            <div className="activity-item">
                              <span className="activity-label">Instagram:</span>
                              <span className="activity-value">{vendor.instagram}</span>
                            </div>
                          )}
                        </div>
                      </div> */}

                      <div className="expanded-section">
                        <h4>📊 Activity</h4>
                        <div className="activity-info">
                          <div className="activity-item">
                            <span className="activity-label">Joined:</span>
                            <span className="activity-value">
                              {new Date(vendor.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Total VCards:</span>
                            <span className="activity-value">{vendor.vcardsCount || 0}</span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Last Login:</span>
                            <span className="activity-value">
                              {vendor.lastLogin 
                                ? new Date(vendor.lastLogin).toLocaleDateString()
                                : 'Never'
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="card-footer">
                    <button
                      className="btn-show-more"
                      onClick={() => toggleExpand(vendor._id)}
                    >
                      {expandedCards[vendor._id] ? (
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

export default VendorListing;