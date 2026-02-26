import { useState } from "react";
import axios from "axios";
import "./CustomerForms.css";

const DeactivateAccountForm = ({ onClose }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    reason: "",
    confirmText: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [step, setStep] = useState(1); // Step 1: Reason, Step 2: Confirmation

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  const validateStep1 = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }

    if (!formData.password) {
      errors.password = "Password is required";
    }

    if (!formData.reason.trim()) {
      errors.reason = "Please tell us why you're leaving";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors = {};

    if (formData.confirmText.toLowerCase() !== "deactivate") {
      errors.confirmText = "Please type 'DEACTIVATE' to confirm";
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
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    setError("");

    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateStep2()) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const response = await axios.put(
        `${API_BASE_URL}/auth/deactivate`,
        {
          email: formData.email,
          password: formData.password,
          reason: formData.reason
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        // Clear all local storage
        localStorage.clear();
        
        // Show success message and redirect
        alert("Your account has been deactivated successfully. You will be redirected to the login page.");
        window.location.href = '/login';
      }
    } catch (error) {
      console.error("Error deactivating account:", error);
      setError(
        error.response?.data?.message || 
        "Failed to deactivate account. Please verify your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container deactivate-form">
      <div className="form-header">
        <h2 className="form-title">Deactivate Account</h2>
        <p className="form-subtitle">We're sad to see you go</p>
        <button className="form-close-btn" onClick={onClose}>×</button>
      </div>

      <div className="deactivate-warning">
        <span className="warning-icon"></span>
        <div className="warning-content">
          <h4>Warning: This action cannot be undone</h4>
          <p>Deactivating your account will:</p>
          <ul>
          </ul>
        </div>
      </div>

      {error && (
        <div className="form-alert form-alert-error">
          <span className="alert-icon"></span>
          <span>{error}</span>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleNextStep} className="form-body">
          <div className="form-section">
            <h3 className="form-section-title">Verify Your Identity</h3>
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address <span className="required">*</span>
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
                  placeholder="Enter your registered email"
                />
              </div>
              {validationErrors.email && (
                <span className="error-message">{validationErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`form-input ${validationErrors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                />
              </div>
              {validationErrors.password && (
                <span className="error-message">{validationErrors.password}</span>
              )}
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Tell Us Why</h3>
            
            <div className="form-group">
              <label htmlFor="reason" className="form-label">
                Reason for Leaving <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <textarea
                  id="reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  className={`form-textarea ${validationErrors.reason ? 'error' : ''}`}
                  placeholder="Please let us know why you're leaving. Your feedback helps us improve."
                  rows="4"
                />
              </div>
              {validationErrors.reason && (
                <span className="error-message">{validationErrors.reason}</span>
              )}
            </div>

            <div className="reason-options">
              <p className="reason-prompt">Quick options:</p>
              <div className="reason-chips">
                {[
                  "Found another service",
                  "Too expensive",
                  "Not using anymore",
                  "Privacy concerns",
                  "Technical issues"
                ].map(option => (
                  <button
                    key={option}
                    type="button"
                    className="reason-chip"
                    onClick={() => setFormData(prev => ({ ...prev, reason: option }))}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-danger"
            >
              Continue
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="form-body">
          <div className="form-section">
            <h3 className="form-section-title">Final Confirmation</h3>
            
            <div className="confirmation-box">
              <p className="confirmation-text">
                To confirm account deactivation, please type <strong>DEACTIVATE</strong> below:
              </p>
              
              <div className="form-group">
                <div className="input-wrapper">
                  <span className="input-icon"></span>
                  <input
                    type="text"
                    name="confirmText"
                    value={formData.confirmText}
                    onChange={handleInputChange}
                    className={`form-input ${validationErrors.confirmText ? 'error' : ''}`}
                    placeholder="Type DEACTIVATE"
                  />
                </div>
                {validationErrors.confirmText && (
                  <span className="error-message">{validationErrors.confirmText}</span>
                )}
              </div>
            </div>

            <div className="final-warning">
              <p>
                Once you deactivate your account, there is no going back. 
                Please be certain before proceeding.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-secondary"
              disabled={loading}
            >
              Go Back
            </button>
            <button
              type="submit"
              className="btn-danger-confirm"
              disabled={loading}
            >
              {loading ? "Deactivating..." : "Deactivate My Account"}
            </button>
          </div>
        </form>
      )}

      <div className="form-footer">
        <p className="help-text">
          Need help? <a href="/support">Contact our support team</a>
        </p>
      </div>
    </div>
  );
};

export default DeactivateAccountForm;