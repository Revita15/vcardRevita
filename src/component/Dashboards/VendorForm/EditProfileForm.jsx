import React, { useState, useEffect } from 'react';
import './EditProfileForm.css';

const EditProfileForm = ({ vendorData, onUpdate, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    alternatePhone: '',
    gender: '',
    businessName: '',
    businessCategory: '',
    customCategory: '',
    businessTagline: '',
    yearsOfExperience: '',
    shopAddress: '',
    city: '',
    state: '',
    pincode: '',
    googleMapLink: '',
    websiteUrl: '',
    instagram: '',
    facebook: '',
    whatsappNumber: '',
    linkedin: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchVendorProfile();
  }, []);

  const fetchVendorProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/api/vendor/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Vendor profile response:', data);
        
        if (data.success && data.user) {
          const userData = data.user;
          setFormData(prevData => ({
            ...prevData,
            fullName: userData.username || '',
            email: userData.email || '',
            contactNumber: userData.contact || '',
            whatsappNumber: userData.contact || ''
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
      setMessage({ type: 'error', text: 'Failed to load profile data' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-profile-form-container">
        <div className="edit-profile-form animate-fade-in">
          <div className="form-header">
            <h2>🏪 Edit Profile</h2>
            <p>Loading your vendor information</p>
          </div>
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const businessCategories = [
    'Retail',
    'IT Services',
    'Real Estate',
    'Education',
    'Healthcare',
    'Freelancer',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      // Default navigation to dashboard
      window.location.href = '/dashboard';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const updateData = {
        username: formData.fullName,
        contact: formData.contactNumber
      };

      const response = await fetch(`${API_BASE_URL}/api/vendor/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        if (onUpdate) onUpdate();
        
        setTimeout(() => {
          setMessage({ type: '', text: '' });
        }, 3000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update profile' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="edit-profile-form-container">
      <div className="edit-profile-form animate-fade-in">
        <div className="form-header">
          <h2>🏪 Edit Profile</h2>
          <p>Update your vendor information</p>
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
                    placeholder="Enter your full name"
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
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="contactNumber">Contact Number <span className="required">*</span></label>
                  <input
                    type="tel"
                    id="contactNumber"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    required
                    placeholder="+91 1234567890"
                    pattern="[0-9+\-\s()]+"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="alternatePhone">Alternate Phone</label>
                  <input
                    type="tel"
                    id="alternatePhone"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="+91 0987654321"
                    pattern="[0-9+\-\s()]+"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Business Basic Info */}
            <div className="form-section">
              <h3 className="section-title">🏢 Business Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="businessName">Business Name <span className="required">*</span></label>
                  <input
                    type="text"
                    id="businessName"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your business name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="businessCategory">Business Category <span className="required">*</span></label>
                  <select
                    id="businessCategory"
                    name="businessCategory"
                    value={formData.businessCategory}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {businessCategories.map(category => (
                      <option key={category} value={category.toLowerCase().replace(' ', '-')}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.businessCategory === 'other' && (
                <div className="form-row animate-slide-down">
                  <div className="form-group">
                    <label htmlFor="customCategory">Specify Your Service <span className="required">*</span></label>
                    <input
                      type="text"
                      id="customCategory"
                      name="customCategory"
                      value={formData.customCategory}
                      onChange={handleChange}
                      required={formData.businessCategory === 'other'}
                      placeholder="Describe your service"
                    />
                  </div>
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="businessTagline">Business Tagline</label>
                  <input
                    type="text"
                    id="businessTagline"
                    name="businessTagline"
                    value={formData.businessTagline}
                    onChange={handleChange}
                    placeholder="A catchy tagline for your business"
                    maxLength="100"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="yearsOfExperience">Years of Experience</label>
                  <input
                    type="number"
                    id="yearsOfExperience"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Address Details */}
            <div className="form-section">
              <h3 className="section-title">🌍 Address Details</h3>
              
              <div className="form-row">
                <div className="form-group full-width">
                  <label htmlFor="shopAddress">Shop/Office Address</label>
                  <textarea
                    id="shopAddress"
                    name="shopAddress"
                    value={formData.shopAddress}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter your complete address"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="state">State</label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pincode">Pincode</label>
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="123456"
                    pattern="[0-9]{6}"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="googleMapLink">Google Map Location</label>
                  <input
                    type="url"
                    id="googleMapLink"
                    name="googleMapLink"
                    value={formData.googleMapLink}
                    onChange={handleChange}
                    placeholder="https://maps.google.com/..."
                  />
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="form-section">
              <h3 className="section-title">🌐 Social Media Links</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="websiteUrl">Website URL</label>
                  <input
                    type="url"
                    id="websiteUrl"
                    name="websiteUrl"
                    value={formData.websiteUrl}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="whatsappNumber">WhatsApp Number</label>
                  <input
                    type="tel"
                    id="whatsappNumber"
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    placeholder="+91 1234567890"
                    pattern="[0-9+\-\s()]+"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="instagram">Instagram</label>
                  <input
                    type="text"
                    id="instagram"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    placeholder="@yourusername or profile URL"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="facebook">Facebook</label>
                  <input
                    type="text"
                    id="facebook"
                    name="facebook"
                    value={formData.facebook}
                    onChange={handleChange}
                    placeholder="Profile URL"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="linkedin">LinkedIn</label>
                  <input
                    type="text"
                    id="linkedin"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="Profile URL"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Fixed Footer Actions */}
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
                Updating...
              </>
            ) : (
              <>
                <span className="btn-icon">💾</span>
                Update Profile
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileForm;