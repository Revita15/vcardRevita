import React, { useState, useEffect } from 'react';
import './UpdateVendor.css';

const API_BASE_URL = 'http://localhost:5000';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
  'Content-Type': 'application/json',
});

const UpdateVendor = ({ onBack }) => {
  const [vendors, setVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState({});
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleEditClick = (vendor) => {
    setEditingVendor(vendor._id);
    setFormData({ ...vendor });
    setExpandedCards(prev => ({ ...prev, [vendor._id]: true }));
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
      const updatedVendor = updatedData?.vendor || formData;

      setVendors(prev => prev.map(v => v.id === formData.id ? { ...v, ...updatedVendor } : v));
      setEditingVendor(null);
      showMessage('success', `✅ ${formData.businessName || formData.fullName} updated successfully!`);
    } catch (err) {
      showMessage('error', `❌ Update failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
    if (editingVendor === id) setEditingVendor(null);
  };

  if (isLoading) {
    return (
      <div className="uv-page">
        <div className="uv-spinner-wrap">
          <div className="uv-spinner"></div>
          <p>Loading vendors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="uv-page">
      <div className="uv-container">

        {/* Header */}
        <div className="uv-header">
          <div className="uv-header-text">
            <h2>✏️ Update Vendor</h2>
            <p>Select a vendor to edit their details</p>
          </div>
          <button className="uv-btn-back" onClick={onBack || (() => window.location.href = '/dashboard')}>
            ← Back
          </button>
        </div>

        {/* Message Bar */}
        {message.text && (
          <div className={`uv-message uv-message--${message.type}`}>
            {message.text}
            {message.type === 'error' && (
              <button className="uv-message-retry" onClick={fetchVendors}>Retry</button>
            )}
          </div>
        )}

        {/* Cards */}
        <div className="uv-scroll">
          {vendors.length === 0 ? (
            <div className="uv-empty">
              <div className="uv-empty-icon">📭</div>
              <h3>No Vendors Found</h3>
              <p>No vendors have been registered yet.</p>
            </div>
          ) : (
            <div className="uv-grid">
              {vendors.map((vendor, index) => (
                <div
                  key={vendor.id}
                  className={`uv-card ${vendor.status === 'inactive' ? 'uv-card--inactive' : ''}`}
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {/* Card Header */}
                  <div className="uv-card-header">
                    <div className={`uv-avatar ${vendor.status === 'inactive' ? 'uv-avatar--inactive' : ''}`}>
                      {(vendor.businessName || vendor.fullName)?.charAt(0).toUpperCase()}
                    </div>
                    <div className="uv-card-info">
                      <h3>{vendor.businessName || vendor.fullName}</h3>
                      <p>{vendor.businessCategory || 'Vendor'}</p>
                    </div>
                    <span className={`uv-badge uv-badge--${vendor.status}`}>
                      {vendor.status === 'active' ? '🟢 Active' : '🔴 Inactive'}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="uv-card-body">
                    <div className="uv-info-row">
                      <span className="uv-info-icon">👤</span>
                      <span className="uv-info-text">{vendor.fullName}</span>
                    </div>
                    <div className="uv-info-row">
                      <span className="uv-info-icon">📧</span>
                      <span className="uv-info-text">{vendor.email}</span>
                    </div>
                    <div className="uv-info-row">
                      <span className="uv-info-icon">📱</span>
                      <span className="uv-info-text">{vendor.contactNumber}</span>
                    </div>
                    {vendor.city && (
                      <div className="uv-info-row">
                        <span className="uv-info-icon">📍</span>
                        <span className="uv-info-text">{vendor.city}, {vendor.state}</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Section */}
                  {expandedCards[vendor.id] && (
                    <div className="uv-card-expanded">
                      {editingVendor === vendor.id ? (

                        /* ---- Edit Form ---- */
                        <form onSubmit={handleUpdate} className="uv-edit-form">
                          <h4>✏️ Edit Vendor Details</h4>
                          <div className="uv-form-grid">

                            <div className="uv-form-field">
                              <label>Full Name <span className="uv-required">*</span></label>
                              <input type="text" name="fullName" value={formData.fullName || ''} onChange={handleChange} required />
                            </div>
                            <div className="uv-form-field">
                              <label>Business Name</label>
                              <input type="text" name="businessName" value={formData.businessName || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Email <span className="uv-required">*</span></label>
                              <input type="email" name="email" value={formData.email || ''} onChange={handleChange} required />
                            </div>
                            <div className="uv-form-field">
                              <label>Contact Number</label>
                              <input type="tel" name="contactNumber" value={formData.contactNumber || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>WhatsApp Number</label>
                              <input type="tel" name="whatsappNumber" value={formData.whatsappNumber || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Alternate Phone</label>
                              <input type="tel" name="alternatePhone" value={formData.alternatePhone || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Business Category</label>
                              <input type="text" name="businessCategory" value={formData.businessCategory || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Years of Experience</label>
                              <input type="number" name="yearsOfExperience" value={formData.yearsOfExperience || ''} onChange={handleChange} min="0" />
                            </div>
                            <div className="uv-form-field">
                              <label>City</label>
                              <input type="text" name="city" value={formData.city || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>State</label>
                              <input type="text" name="state" value={formData.state || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Pincode</label>
                              <input type="text" name="pincode" value={formData.pincode || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Status</label>
                              <select name="status" value={formData.status || 'active'} onChange={handleChange}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </div>
                            <div className="uv-form-field uv-form-field--full">
                              <label>Business Tagline</label>
                              <input type="text" name="businessTagline" value={formData.businessTagline || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field uv-form-field--full">
                              <label>Shop Address</label>
                              <input type="text" name="shopAddress" value={formData.shopAddress || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Website URL</label>
                              <input type="text" name="websiteUrl" value={formData.websiteUrl || ''} onChange={handleChange} />
                            </div>
                            <div className="uv-form-field">
                              <label>Instagram</label>
                              <input type="text" name="instagram" value={formData.instagram || ''} onChange={handleChange} />
                            </div>

                          </div>

                          <div className="uv-form-actions">
                            <button type="button" className="uv-btn uv-btn--secondary" onClick={() => setEditingVendor(null)} disabled={isSubmitting}>
                              Cancel
                            </button>
                            <button type="submit" className="uv-btn uv-btn--primary" disabled={isSubmitting}>
                              {isSubmitting
                                ? <><span className="uv-btn-spinner"></span> Saving...</>
                                : <>✓ Save Changes</>
                              }
                            </button>
                          </div>
                        </form>

                      ) : (

                        /* ---- Read View ---- */
                        <div className="uv-details">
                          <h4>🏢 Business Details</h4>
                          <div className="uv-details-grid">
                            {vendor.businessTagline && (
                              <div className="uv-detail uv-detail--full">
                                <span className="uv-detail-label">Tagline</span>
                                <span className="uv-detail-value uv-tagline">"{vendor.businessTagline}"</span>
                              </div>
                            )}
                            {vendor.shopAddress && (
                              <div className="uv-detail uv-detail--full">
                                <span className="uv-detail-label">Address</span>
                                <span className="uv-detail-value">{vendor.shopAddress}</span>
                              </div>
                            )}
                            {vendor.yearsOfExperience && (
                              <div className="uv-detail">
                                <span className="uv-detail-label">Experience</span>
                                <span className="uv-detail-value">{vendor.yearsOfExperience} years</span>
                              </div>
                            )}
                            <div className="uv-detail">
                              <span className="uv-detail-label">Joined</span>
                              <span className="uv-detail-value">{new Date(vendor.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="uv-detail">
                              <span className="uv-detail-label">VCards</span>
                              <span className="uv-detail-value">{vendor.vcardsCount || 0}</span>
                            </div>
                            {vendor.websiteUrl && (
                              <div className="uv-detail">
                                <span className="uv-detail-label">Website</span>
                                <a
                                  className="uv-detail-value uv-link"
                                  href={vendor.websiteUrl.startsWith('http') ? vendor.websiteUrl : `https://${vendor.websiteUrl}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {vendor.websiteUrl}
                                </a>
                              </div>
                            )}
                            {vendor.instagram && (
                              <div className="uv-detail">
                                <span className="uv-detail-label">Instagram</span>
                                <span className="uv-detail-value">{vendor.instagram}</span>
                              </div>
                            )}
                          </div>
                        </div>

                      )}
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className="uv-card-footer">
                    <button className="uv-btn-toggle" onClick={() => toggleExpand(vendor.id)}>
                      {expandedCards[vendor.id] ? '▲ Hide Details' : '▼ Show More'}
                    </button>
                    <button
                      className="uv-btn uv-btn--edit"
                      onClick={() => handleEditClick(vendor)}
                      disabled={editingVendor === vendor.id}
                    >
                      ✏️ Edit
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

export default UpdateVendor;