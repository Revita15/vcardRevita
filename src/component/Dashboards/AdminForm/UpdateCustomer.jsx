import React, { useState, useEffect } from 'react';
import './ListingStyles.css';
import './FormStyles.css';

const API_BASE_URL = "http://localhost:5000";

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
});

const UpdateCustomer = ({ onBack }) => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleEditClick = (customer) => {
    setEditingCustomer(customer._id);
    setFormData({ ...customer });
    setExpandedCards(prev => ({ ...prev, [customer._id]: true }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/admin/users/${formData._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      });

      if (response.status === 401) {
        showMessage('error', '🔒 Session expired. Please log in again.');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${response.status}`);
      }

      const updatedData = await response.json().catch(() => null);
      const updatedCustomer = updatedData?.customer || formData;

      setCustomers(prev =>
        prev.map(c => c._id === formData._id ? { ...c, ...updatedCustomer } : c)
      );
      setEditingCustomer(null);
      showMessage('success', `✅ ${formData.username} updated successfully!`);
    } catch (err) {
      showMessage('error', `❌ Update failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
    if (editingCustomer === id) setEditingCustomer(null);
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
            <h2>✏️ Update Customer</h2>
            <p>Select a customer to edit their details</p>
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
                className="btn-retry"
                onClick={fetchCustomers}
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
              <div className="empty-icon">📭</div>
              <h3>No Customers Found</h3>
              <p>No customers have been registered yet.</p>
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
                      {(customer.username || 'U').toUpperCase().substring(0, 2)}
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">{customer.username || 'Unknown'}</h3>
                      <p className="user-role">Customer</p>
                    </div>
                    <span className={`status-badge ${customer.isActive ? 'active' : 'inactive'}`}>
                      {customer.isActive ? '🟢 Active' : '🔴 Inactive'}
                    </span>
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

                  {expandedCards[customer.id] && (
                    <div className="card-expanded animate-slide-down">
                      {editingCustomer === customer._id ? (
                        <form onSubmit={handleUpdate} className="inline-edit-form">
                          <div className="expanded-section">
                            <h4>✏️ Edit Customer Details</h4>
                            <div className="edit-grid">
                              <div className="edit-field">
                                <label>Username</label>
                                <input type="text" name="username" value={formData.username || ''} onChange={handleChange} required />
                              </div>
                              <div className="edit-field">
                                <label>Email</label>
                                <input type="email" name="email" value={formData.email || ''} onChange={handleChange} required />
                              </div>
                              <div className="edit-field">
                                <label>Phone Number</label>
                                <input type="tel" name="contact" value={formData.contact || ''} onChange={handleChange} />
                              </div>
                              <div className="edit-field">
                                <label>Gender</label>
                                <select name="gender" value={formData.gender || ''} onChange={handleChange}>
                                  <option value="">Select</option>
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>
                              <div className="edit-field">
                                <label>Date of Birth</label>
                                <input type="date" name="dateOfBirth" value={formData.dateOfBirth ? formData.dateOfBirth.split('T')[0] : ''} onChange={handleChange} />
                              </div>
                              <div className="edit-field">
                                <label>City</label>
                                <input type="text" name="city" value={formData.city || ''} onChange={handleChange} />
                              </div>
                              <div className="edit-field">
                                <label>Pincode</label>
                                <input type="text" name="pincode" value={formData.pincode || ''} onChange={handleChange} />
                              </div>
                              <div className="edit-field">
                                <label>Status</label>
                                <select name="isActive" value={formData.isActive ? 'true' : 'false'} onChange={(e) => handleChange({target: {name: 'isActive', value: e.target.value === 'true'}})}>                                  <option value="true">Active</option>
                                  <option value="false">Inactive</option>
                                </select>
                              </div>
                              <div className="edit-field full-width-field">
                                <label>Address</label>
                                <input type="text" name="address" value={formData.address || ''} onChange={handleChange} />
                              </div>
                              <div className="edit-field">
                                <label>Loyalty Points</label>
                                <input type="number" name="loyaltyPoints" value={formData.loyaltyPoints || 0} onChange={handleChange} />
                              </div>
                            </div>
                          </div>
                          <div className="inline-form-actions">
                            <button type="button" className="btn-secondary-sm" onClick={() => setEditingCustomer(null)} disabled={isSubmitting}>
                              Cancel
                            </button>
                            <button type="submit" className="btn-primary-sm" disabled={isSubmitting}>
                              {isSubmitting ? <><span className="btn-spinner-sm"></span> Saving...</> : <><span className="btn-icon">✓</span> Save Changes</>}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="expanded-section">
                          <h4>📊 Activity & Stats</h4>
                          <div className="activity-info">
                            <div className="activity-item">
                              <span className="activity-label">Joined:</span>
                              <span className="activity-value">{new Date(customer.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="activity-item">
                              <span className="activity-label">Orders:</span>
                              <span className="activity-value">{customer.ordersCount || 0}</span>
                            </div>
                            <div className="activity-item">
                              <span className="activity-label">Total Spent:</span>
                              <span className="activity-value">₹{customer.totalSpent?.toLocaleString() || '0'}</span>
                            </div>
                            <div className="activity-item">
                              <span className="activity-label">Loyalty Points:</span>
                              <span className="activity-value">{customer.loyaltyPoints || 0}</span>
                            </div>
                            {customer.lastPurchase && (
                              <div className="activity-item">
                                <span className="activity-label">Last Purchase:</span>
                                <span className="activity-value">{new Date(customer.lastPurchase).toLocaleDateString()}</span>
                              </div>
                            )}
                            {customer.address && (
                              <div className="activity-item full-width">
                                <span className="activity-label">Address:</span>
                                <span className="activity-value">{customer.address}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="card-footer">
                    <button className="btn-show-more" onClick={() => toggleExpand(customer._id)}>
                      <span className="btn-icon">{expandedCards[customer._id] ? '▲' : '▼'}</span>
                      {expandedCards[customer._id] ? 'Hide Details' : 'Show More'}
                    </button>
                    <button
                      className="btn-edit"
                      onClick={() => handleEditClick(customer)}
                      disabled={editingCustomer === customer._id}
                    >
                      <span className="btn-icon">✏️</span> Edit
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

export default UpdateCustomer;