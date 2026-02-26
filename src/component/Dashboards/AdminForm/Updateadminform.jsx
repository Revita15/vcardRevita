import React, { useState } from 'react';
import './FormStyles.css';

const UpdateAdminForm = ({ onCancel }) => {
  const [searchEmail, setSearchEmail] = useState('');
  const [adminFound, setAdminFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    fullName: '',
    email: '',
    phoneNumber: '',
    role: '',
    department: '',
    permissions: {
      manageAdmins: false,
      manageVendors: false,
      manageCustomers: false,
      viewReports: false,
      systemSettings: false
    },
    status: 'active'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchEmail) {
      setMessage({ type: 'error', text: 'Please enter an email address' });
      return;
    }

    setIsSearching(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`http://localhost:5000/api/auth/admin/users?email=${searchEmail}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (response.ok && result.admin) {
        setFormData({
          id: result.admin.id,
          fullName: result.admin.fullName,
          email: result.admin.email,
          phoneNumber: result.admin.phoneNumber,
          role: result.admin.role,
          department: result.admin.department || '',
          permissions: result.admin.permissions || {
            manageAdmins: false,
            manageVendors: false,
            manageCustomers: false,
            viewReports: false,
            systemSettings: false
          },
          status: result.admin.status
        });
        setAdminFound(true);
        setMessage({ type: 'success', text: 'Admin found! You can now update the details.' });
      } else {
        setMessage({ type: 'error', text: 'Admin not found with this email' });
        setAdminFound(false);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error searching for admin. Please try again.' });
      setAdminFound(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('permissions.')) {
      const permissionName = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        permissions: {
          ...prev.permissions,
          [permissionName]: checked
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`http://localhost:5000/api/auth/admin/users/${formData.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          role: formData.role,
          department: formData.department,
          permissions: formData.permissions,
          status: formData.status
        })
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Admin updated successfully!' });
        
        setTimeout(() => {
          setSearchEmail('');
          setAdminFound(false);
          setMessage({ type: '', text: '' });
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update admin' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-container animate-fade-in">
        <div className="form-header">
          <h2>✏️ Update Sub-Admin</h2>
          <p>Search and update sub-admin details</p>
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            {message.text}
          </div>
        )}

        {!adminFound ? (
          <div className="search-section">
            <h3 className="section-title">🔍 Search Admin</h3>
            <form onSubmit={handleSearch} className="search-form">
              <div className="form-group">
                <label htmlFor="searchEmail">Email Address <span className="required">*</span></label>
                <input
                  type="email"
                  id="searchEmail"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="Enter admin email to search"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn-primary"
                disabled={isSearching}
              >
                {isSearching ? 'Searching...' : 'Search Admin'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="form-scroll-container">
              <form onSubmit={handleSubmit}>
                {/* Personal Information */}
                <div className="form-section">
                  <h3 className="section-title">👤 Personal Information</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="fullName">Full Name <span className="required">*</span></label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email <span className="required">*</span></label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        readOnly
                        className="readonly-field"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phoneNumber">Phone Number <span className="required">*</span></label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        required
                        pattern="[0-9+\-\s()]+"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="department">Department</label>
                      <input
                        type="text"
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* Role & Permissions */}
                <div className="form-section">
                  <h3 className="section-title">🔐 Role & Permissions</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="role">Role <span className="required">*</span></label>
                      <select
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        required
                      >
                        <option value="sub-admin">Sub Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="support">Support Admin</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="status">Status <span className="required">*</span></label>
                      <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        required
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div className="permissions-grid">
                    <label className="permission-item">
                      <input
                        type="checkbox"
                        name="permissions.manageAdmins"
                        checked={formData.permissions.manageAdmins}
                        onChange={handleChange}
                      />
                      <span>Manage Admins</span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        name="permissions.manageVendors"
                        checked={formData.permissions.manageVendors}
                        onChange={handleChange}
                      />
                      <span>Manage Vendors</span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        name="permissions.manageCustomers"
                        checked={formData.permissions.manageCustomers}
                        onChange={handleChange}
                      />
                      <span>Manage Customers</span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        name="permissions.viewReports"
                        checked={formData.permissions.viewReports}
                        onChange={handleChange}
                      />
                      <span>View Reports</span>
                    </label>

                    <label className="permission-item">
                      <input
                        type="checkbox"
                        name="permissions.systemSettings"
                        checked={formData.permissions.systemSettings}
                        onChange={handleChange}
                      />
                      <span>System Settings</span>
                    </label>
                  </div>
                </div>
              </form>
            </div>

            <div className="form-footer">
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => {
                  setAdminFound(false);
                  setSearchEmail('');
                  setMessage({ type: '', text: '' });
                }}
                disabled={isSubmitting}
              >
                ← Back to Search
              </button>
              
              <button 
                type="submit" 
                className="btn-primary"
                disabled={isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <>
                    <span className="btn-spinner"></span>
                    Updating...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">✓</span>
                    Update Admin
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {!adminFound && (
          <div className="form-footer">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={handleCancel}
            >
              <span className="btn-icon">✕</span>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpdateAdminForm;