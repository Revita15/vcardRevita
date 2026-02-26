import React, { useState, useEffect } from 'react';
import './ListingStyles.css';

const CustomerListing = ({ onBack }) => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/customer/list', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers || []);
      } else {
        setMessage({ type: 'error', text: 'Failed to load customers' });
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (customerId) => {
    setExpandedCards(prev => ({
      ...prev,
      [customerId]: !prev[customerId]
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
          <p>Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="listing-page-container">
      <div className="listing-container animate-fade-in">
        <div className="listing-header">
          <div className="header-content">
            <h2>👥 Customer Listing</h2>
            <p>All registered customers</p>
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
          {customers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No Customers Found</h3>
              <p>No customers have been added yet.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {customers.map((customer, index) => (
                <div
                  key={customer._id}
                  className="user-card animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Card Header */}
                  <div className="card-header">
                    <div className="user-avatar customer-avatar">
                      {(customer.username || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">{customer.username}</h3>
                      <p className="user-role">Customer</p>
                    </div>
                    <span className={`status-badge ${customer.isActive ? 'active' : 'inactive'}`}>
                      {customer.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body - Basic Info */}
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
                  </div>

                  {/* Expanded Details */}
                  {expandedCards[customer._id] && (
                    <div className="card-expanded animate-slide-down">
                      <div className="expanded-section">
                        <h4>👤 Personal Information</h4>
                        <div className="activity-info">
                          {customer.gender && (
                            <div className="activity-item">
                              <span className="activity-label">Gender:</span>
                              <span className="activity-value">{customer.gender}</span>
                            </div>
                          )}
                          {customer.dateOfBirth && (
                            <div className="activity-item">
                              <span className="activity-label">Date of Birth:</span>
                              <span className="activity-value">
                                {new Date(customer.dateOfBirth).toLocaleDateString()}
                              </span>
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
                        </div>
                      </div>

                      <div className="expanded-section">
                        <h4>📊 Activity & Stats</h4>
                        <div className="activity-info">
                          <div className="activity-item">
                            <span className="activity-label">Joined:</span>
                            <span className="activity-value">
                              {new Date(customer.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Total Orders:</span>
                            <span className="activity-value">{customer.ordersCount || 0}</span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Last Purchase:</span>
                            <span className="activity-value">
                              {customer.lastPurchase 
                                ? new Date(customer.lastPurchase).toLocaleDateString()
                                : 'No purchases'
                              }
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Total Spent:</span>
                            <span className="activity-value">
                              ₹{customer.totalSpent?.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Last Login:</span>
                            <span className="activity-value">
                              {customer.lastLogin 
                                ? new Date(customer.lastLogin).toLocaleString()
                                : 'Never'
                              }
                            </span>
                          </div>
                          <div className="activity-item">
                            <span className="activity-label">Loyalty Points:</span>
                            <span className="activity-value">{customer.loyaltyPoints || 0}</span>
                          </div>
                        </div>
                      </div>

                      {customer.preferences && (
                        <div className="expanded-section">
                          <h4>⚙️ Preferences</h4>
                          <div className="permissions-list">
                            {customer.preferences.emailNotifications && (
                              <span className="permission-tag">✉️ Email Notifications</span>
                            )}
                            {customer.preferences.smsNotifications && (
                              <span className="permission-tag">📱 SMS Notifications</span>
                            )}
                            {customer.preferences.newsletter && (
                              <span className="permission-tag">📰 Newsletter</span>
                            )}
                            {customer.preferences.promotionalOffers && (
                              <span className="permission-tag">🎁 Promotional Offers</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="card-footer">
                    <button
                      className="btn-show-more"
                      onClick={() => toggleExpand(customer._id)}
                    >
                      {expandedCards[customer._id] ? (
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

export default CustomerListing;