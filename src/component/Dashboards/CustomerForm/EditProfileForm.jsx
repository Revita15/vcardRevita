import { useState, useEffect } from "react";
import axios from "axios";
import "./CustomerForms.css";

const EditProfileForm = ({ onClose }) => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    contactnumber: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await axios.get(`${API_BASE_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("response of customer ", response);

      if (response.data.success) {
        const userData = response.data.user;
        setFormData({
          username: userData.username || "",
          email: userData.email || "",
          contactnumber: userData.contact || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      setError("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    } else if (formData.username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }

    if (formData.contactnumber && !/^[+]?[\d\s-()]+$/.test(formData.contactnumber)) {
      errors.contactnumber = "Phone number is invalid";
    }

    if (showPasswordSection) {
      if (!formData.currentPassword) {
        errors.currentPassword = "Current password is required to change password";
      }

      if (formData.newPassword) {
        if (formData.newPassword.length < 6) {
          errors.newPassword = "New password must be at least 6 characters";
        }
        if (formData.newPassword !== formData.confirmPassword) {
          errors.confirmPassword = "Passwords do not match";
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const updateData = {
        username: formData.username,
        contact: formData.contactnumber
      };

      // Include password fields only if password change is requested
      if (showPasswordSection && formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.password = formData.newPassword;
      }

      const response = await axios.put(
        `${API_BASE_URL}/api/auth/profile`,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setSuccess("Profile updated successfully!");
        // Update localStorage with new username
        localStorage.setItem("username", formData.username);
        
        // Clear password fields
        setFormData(prev => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        }));
        setShowPasswordSection(false);

        // Close form after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setError(
        error.response?.data?.message || 
        "Failed to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.username) {
    return (
      <div className="form-container">
        <div className="form-loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h2 className="form-title">Edit Profile</h2>
        <p className="form-subtitle">Update your account information</p>
        <button className="form-close-btn" onClick={onClose}>×</button>
      </div>

      {error && (
        <div className="form-alert form-alert-error">
          <span className="alert-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="form-alert form-alert-success">
          <span className="alert-icon">✓</span>
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-body">
        <div className="form-section">
          <h3 className="form-section-title">Basic Information</h3>
          
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username <span className="required">*</span>
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                className={`form-input ${validationErrors.username ? 'error' : ''}`}
                placeholder="Enter your username"
              />
            </div>
            {validationErrors.username && (
              <span className="error-message">{validationErrors.username}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email <span className="required">*</span>
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`form-input ${validationErrors.email ? 'error' : ''}`}
                placeholder="Enter your email"
              />
            </div>
            {validationErrors.email && (
              <span className="error-message">{validationErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contactnumber" className="form-label">
              Phone Number
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                type="tel"
                id="contactnumber"
                name="contactnumber"
                value={formData.contactnumber}
                onChange={handleInputChange}
                className={`form-input ${validationErrors.contactnumber ? 'error' : ''}`}
                placeholder="Enter your phone number"
              />
            </div>
            {validationErrors.contactnumber && (
              <span className="error-message">{validationErrors.contactnumber}</span>
            )}
          </div>
        </div>

        <div className="form-section">
          <div className="section-header-with-toggle">
            <h3 className="form-section-title">Change Password</h3>
            <button
              type="button"
              className="toggle-section-btn"
              onClick={() => setShowPasswordSection(!showPasswordSection)}
            >
              {showPasswordSection ? "Cancel" : "Change Password"}
            </button>
          </div>

          {showPasswordSection && (
            <div className="password-section">
              <div className="form-group">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password <span className="required">*</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleInputChange}
                    className={`form-input ${validationErrors.currentPassword ? 'error' : ''}`}
                    placeholder="Enter current password"
                  />
                </div>
                {validationErrors.currentPassword && (
                  <span className="error-message">{validationErrors.currentPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    className={`form-input ${validationErrors.newPassword ? 'error' : ''}`}
                    placeholder="Enter new password"
                  />
                </div>
                {validationErrors.newPassword && (
                  <span className="error-message">{validationErrors.newPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm New Password
                </label>
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`form-input ${validationErrors.confirmPassword ? 'error' : ''}`}
                    placeholder="Confirm new password"
                  />
                </div>
                {validationErrors.confirmPassword && (
                  <span className="error-message">{validationErrors.confirmPassword}</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfileForm;