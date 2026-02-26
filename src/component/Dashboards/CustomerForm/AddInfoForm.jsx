import { useState } from "react";
import axios from "axios";
import "./CustomerForms.css";

const AddInfoForm = ({ onClose }) => {
  const [formData, setFormData] = useState({
    address: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    bio: "",
    preferences: "",
    alternatePhone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const validateForm = () => {
    const errors = {};

    if (formData.zipcode && !/^\d{5,6}$/.test(formData.zipcode)) {
      errors.zipcode = "Invalid zipcode format";
    }

    if (formData.alternatePhone && !/^[+]?[\d\s-()]+$/.test(formData.alternatePhone)) {
      errors.alternatePhone = "Invalid phone number";
    }

    if (formData.emergencyPhone && !/^[+]?[\d\s-()]+$/.test(formData.emergencyPhone)) {
      errors.emergencyPhone = "Invalid phone number";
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

      // Filter out empty fields
      const dataToSubmit = Object.keys(formData).reduce((acc, key) => {
        if (formData[key].trim() !== "") {
          acc[key] = formData[key];
        }
        return acc;
      }, {});

      const response = await axios.put(
        `${API_BASE_URL}/api/auth/profile`,
        dataToSubmit,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setSuccess("Additional information saved successfully!");
        
        // Reset form
        setFormData({
          address: "",
          city: "",
          state: "",
          zipcode: "",
          country: "",
          bio: "",
          preferences: "",
          alternatePhone: "",
          emergencyContact: "",
          emergencyPhone: ""
        });

        // Close form after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error("Error saving additional info:", error);
      setError(
        error.response?.data?.message || 
        "Failed to save information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h2 className="form-title">Add Additional Information</h2>
        <p className="form-subtitle">Complete your profile with more details</p>
        <button className="form-close-btn" onClick={onClose}>×</button>
      </div>

      {error && (
        <div className="form-alert form-alert-error">
          <span className="alert-icon"></span>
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
          <h3 className="form-section-title">Address Information</h3>
          
          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Street Address
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="form-input"
                placeholder="123 Main Street"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city" className="form-label">
                City
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="City name"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="state" className="form-label">
                State
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="State"
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="zipcode" className="form-label">
                Zipcode
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <input
                  type="text"
                  id="zipcode"
                  name="zipcode"
                  value={formData.zipcode}
                  onChange={handleInputChange}
                  className={`form-input ${validationErrors.zipcode ? 'error' : ''}`}
                  placeholder="12345"
                />
              </div>
              {validationErrors.zipcode && (
                <span className="error-message">{validationErrors.zipcode}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="country" className="form-label">
                Country
              </label>
              <div className="input-wrapper">
                <span className="input-icon"></span>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Country"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Personal Information</h3>
          
          <div className="form-group">
            <label htmlFor="bio" className="form-label">
              Bio
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Tell us about yourself..."
                rows="4"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="preferences" className="form-label">
              Preferences
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <textarea
                id="preferences"
                name="preferences"
                value={formData.preferences}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Your preferences and interests..."
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Contact Information</h3>
          
          <div className="form-group">
            <label htmlFor="alternatePhone" className="form-label">
              Alternate Phone Number
            </label>
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                type="tel"
                id="alternatePhone"
                name="alternatePhone"
                value={formData.alternatePhone}
                onChange={handleInputChange}
                className={`form-input ${validationErrors.alternatePhone ? 'error' : ''}`}
                placeholder="+1 234-567-8900"
              />
            </div>
            {validationErrors.alternatePhone && (
              <span className="error-message">{validationErrors.alternatePhone}</span>
            )}
          </div>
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
            {loading ? "Saving..." : "Save Information"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddInfoForm;