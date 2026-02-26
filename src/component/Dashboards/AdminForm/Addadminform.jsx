import React, { useState } from 'react';
import './FormStyles.css';

const AddAdminForm = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: 'sub-admin',
    department: '',
    permissions: {
      manageAdmins: false,
      manageVendors: false,
      manageCustomers: false,
      viewReports: false,
      systemSettings: false
    },
    password: '',
    confirmPassword: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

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
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match!' });
      return;
    }

    if (formData.password.length < 3) {
      setMessage({ type: 'error', text: 'Password must be at least 3 characters long!' });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:5000/api/auth/admin/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: formData.fullName.split(' ')[0] || formData.email.split('@')[0],
          email: formData.email,
          contact: formData.phoneNumber,
          role: formData.role === 'sub-admin' ? 'admin' : formData.role,
          password: formData.password
        })
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Sub-admin added successfully!' });
        
        // Reset form after 2 seconds
        setTimeout(() => {
          setFormData({
            fullName: '',
            email: '',
            phoneNumber: '',
            role: 'sub-admin',
            department: '',
            permissions: {
              manageAdmins: false,
              manageVendors: false,
              manageCustomers: false,
              viewReports: false,
              systemSettings: false
            },
            password: '',
            confirmPassword: ''
          });
          setMessage({ type: '', text: '' });
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to add sub-admin' });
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
          <h2>👨‍💼 Add Sub-Admin</h2>
          <p>Create a new sub-admin account</p>
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            {message.text}
          </div>
        )}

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
                    placeholder="Enter full name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email <span className="required">*</span></label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="admin@example.com"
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
                    placeholder="+1 234 567 8900"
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
                    placeholder="e.g., Operations, Support"
                  />
                </div>
              </div>
            </div>

            {/* Role & Permissions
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
            </div> */}

            {/* Security */}
            <div className="form-section">
              <h3 className="section-title">🔒 Security</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">Password <span className="required">*</span></label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Minimum 8 characters"
                    minLength="8"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password <span className="required">*</span></label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder="Re-enter password"
                    minLength="8"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="form-footer">
          <button 
            type="button" 
            className="btn-secondary"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            <span className="btn-icon">✕</span>
            Cancel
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
                Adding...
              </>
            ) : (
              <>
                <span className="btn-icon">✓</span>
                Add Sub-Admin
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAdminForm;