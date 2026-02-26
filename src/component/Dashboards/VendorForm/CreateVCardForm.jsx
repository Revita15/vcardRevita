import React, { useState, useEffect } from 'react';
import VCardPreview from './VCardPreview';
import './CreateVCardForm.css';

const CreateVCardForm = ({ vendorData, onCancel }) => {
  const [step, setStep] = useState(1);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    alternatePhone: '',
    businessName: '',
    businessCategory: '',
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
    linkedin: '',
    aboutBusiness: '',
    anotherEmail: '',
    services: [{ name: '', description: '', price: '' }],
    workingHours: {
      monday: { open: '09:00', close: '18:00', closed: false },
      tuesday: { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday: { open: '09:00', close: '18:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '09:00', close: '18:00', closed: false },
      sunday: { open: '09:00', close: '18:00', closed: true }
    },
    // theme: 'light',
    fontStyle: 'inter',
    primaryColor: '#6B6ED4',
    layoutStyle: 'modern',
    customUrl: '',
    enableWhatsApp: true,
    enableCall: true,
    enableEmail: true,
    enableShare: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (vendorData) {
      setFormData(prev => ({
        ...prev,
        ...vendorData
      }));
    }
  }, [vendorData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleServiceChange = (index, field, value) => {
    const updatedServices = [...formData.services];
    updatedServices[index][field] = value;
    setFormData(prev => ({ ...prev, services: updatedServices }));
  };

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      services: [...prev.services, { name: '', description: '', price: '' }]
    }));
  };

  const removeService = (index) => {
    const updatedServices = formData.services.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, services: updatedServices }));
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setFormData(prev => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: {
          ...prev.workingHours[day],
          [field]: value
        }
      }
    }));
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      window.location.href = '/dashboard';
    }
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      // Validate required fields
      if (!formData.fullName || !formData.businessName) {
        setMessage({ type: 'error', text: 'Please fill in Full Name and Business Name' });
        setIsSubmitting(false);
        return;
      }

      const token = localStorage.getItem('authToken');
      if (!token) {
        setMessage({ type: 'error', text: 'Authentication token not found. Please login again.' });
        setIsSubmitting(false);
        return;
      }

      console.log('Submitting VCard form:', formData);

      const response = await fetch(`${API_BASE_URL}/api/vcard/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      console.log('VCard response status:', response.status);

      const result = await response.json();
      console.log('VCard response:', result);

      if (response.ok) {
        setMessage({ type: 'success', text: 'VCard created successfully!' });
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('submenuLoaded', {
            detail: { content: 'your vcards loaded successfully' }
          }));
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to create VCard' });
      }
    } catch (error) {
      console.error('VCard creation error:', error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="form-step animate-slide-in">
      <h3 className="step-title">🏢 Basic Business Information</h3>

      {/* ── Personal & Business ── */}
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fullName">Full Name <span className="required">*</span></label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="businessName">Business Name <span className="required">*</span></label>
          <input
            type="text"
            id="businessName"
            name="businessName"
            value={formData.businessName}
            onChange={handleChange}
            placeholder="Enter your business name"
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="your@email.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactNumber">Contact Number</label>
          <input
            type="tel"
            id="contactNumber"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleChange}
            placeholder="+91 1234567890"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="businessCategory">Business Category</label>
          <input
            type="text"
            id="businessCategory"
            name="businessCategory"
            value={formData.businessCategory}
            onChange={handleChange}
            placeholder="e.g., Retail, IT Services, Healthcare..."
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
            placeholder="e.g., 5"
            min="0"
            max="100"
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="businessTagline">Business Tagline</label>
        <input
          type="text"
          id="businessTagline"
          name="businessTagline"
          value={formData.businessTagline}
          onChange={handleChange}
          placeholder="Your business tagline"
        />
      </div>

      <div className="form-group">
        <label htmlFor="aboutBusiness">
          About Your Business{' '}
          <span className="char-count">{formData.aboutBusiness.length}/500</span>
        </label>
        <textarea
          id="aboutBusiness"
          name="aboutBusiness"
          value={formData.aboutBusiness}
          onChange={handleChange}
          rows="4"
          maxLength="500"
          placeholder="Describe your business, what you offer, and what makes you unique..."
        />
      </div>

      <div className="form-group">
        <label htmlFor="anotherEmail">Additional Email (Optional)</label>
        <input
          type="email"
          id="anotherEmail"
          name="anotherEmail"
          value={formData.anotherEmail}
          onChange={handleChange}
          placeholder="support@yourbusiness.com"
        />
      </div>

      {/* ── Business Location ── */}
      <div className="field-section-divider" />
      <h3 className="step-title" style={{ marginBottom: '20px' }}>📍 Business Location</h3>

      <div className="form-group">
        <label htmlFor="shopAddress">
          Shop / Office Address <span className="required">*</span>
        </label>
        <textarea
          id="shopAddress"
          name="shopAddress"
          value={formData.shopAddress}
          onChange={handleChange}
          rows="2"
          required
          placeholder="e.g., Shop No. 12, Main Market Road"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="city">
            City <span className="required">*</span>
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="e.g., Indore"
            required
          />
        </div>

        <div className="form-group">
  <label htmlFor="state">
    State <span className="required">*</span>
  </label>
  <select
    id="state"
    name="state"
    value={formData.state}
    onChange={handleChange}
    required
  >
    <option value="">Select State</option>
    <option value="Andhra Pradesh">Andhra Pradesh</option>
    <option value="Arunachal Pradesh">Arunachal Pradesh</option>
    <option value="Assam">Assam</option>
    <option value="Bihar">Bihar</option>
    <option value="Chhattisgarh">Chhattisgarh</option>
    <option value="Goa">Goa</option>
    <option value="Gujarat">Gujarat</option>
    <option value="Haryana">Haryana</option>
    <option value="Himachal Pradesh">Himachal Pradesh</option>
    <option value="Jharkhand">Jharkhand</option>
    <option value="Karnataka">Karnataka</option>
    <option value="Kerala">Kerala</option>
    <option value="Madhya Pradesh">Madhya Pradesh</option>
    <option value="Maharashtra">Maharashtra</option>
    <option value="Manipur">Manipur</option>
    <option value="Meghalaya">Meghalaya</option>
    <option value="Mizoram">Mizoram</option>
    <option value="Nagaland">Nagaland</option>
    <option value="Odisha">Odisha</option>
    <option value="Punjab">Punjab</option>
    <option value="Rajasthan">Rajasthan</option>
    <option value="Sikkim">Sikkim</option>
    <option value="Tamil Nadu">Tamil Nadu</option>
    <option value="Telangana">Telangana</option>
    <option value="Tripura">Tripura</option>
    <option value="Uttar Pradesh">Uttar Pradesh</option>
    <option value="Uttarakhand">Uttarakhand</option>
    <option value="West Bengal">West Bengal</option>
    <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
    <option value="Chandigarh">Chandigarh</option>
    <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
    <option value="Delhi">Delhi</option>
    <option value="Jammu and Kashmir">Jammu and Kashmir</option>
    <option value="Ladakh">Ladakh</option>
    <option value="Lakshadweep">Lakshadweep</option>
    <option value="Puducherry">Puducherry</option>
  </select>
</div>
 </div>
 

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="pincode">
            Pincode <span className="required">*</span>
          </label>
          <input
            type="text"
            id="pincode"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            placeholder="e.g., 452001"
            maxLength="6"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="googleMapLink">Google Map Link</label>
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

      {/* ── Services / Products ── */}
      <div className="field-section-divider" />
      <div className="services-section">
        <div className="section-header">
          <h4>🛍 Services / Products</h4>
          <button type="button" className="btn-add-service" onClick={addService}>
            + Add Service
          </button>
        </div>

        {formData.services.map((service, index) => (
          <div key={index} className="service-item animate-scale-in">
            <div className="service-header">
              <span className="service-number">Service {index + 1}</span>
              {formData.services.length > 1 && (
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeService(index)}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Service/Product Name</label>
                <input
                  type="text"
                  value={service.name}
                  onChange={(e) => handleServiceChange(index, 'name', e.target.value)}
                  placeholder="e.g., Web Design"
                />
              </div>

              <div className="form-group">
                <label>Price (Optional)</label>
                <input
                  type="text"
                  value={service.price}
                  onChange={(e) => handleServiceChange(index, 'price', e.target.value)}
                  placeholder="₹5,000"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={service.description}
                onChange={(e) => handleServiceChange(index, 'description', e.target.value)}
                rows="3"
                placeholder="Describe this service/product..."
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="form-step animate-slide-in">
      <h3 className="step-title">⏰ Working Hours</h3>

      <div className="working-hours-grid">
        {Object.keys(formData.workingHours).map(day => (
          <div key={day} className="working-hours-item">
            <div className="day-header">
              <span className="day-name">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={!formData.workingHours[day].closed}
                  onChange={(e) => handleWorkingHoursChange(day, 'closed', !e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {!formData.workingHours[day].closed && (
              <div className="time-inputs animate-slide-down">
                <div className="time-group">
                  <label>Open</label>
                  <input
                    type="time"
                    value={formData.workingHours[day].open}
                    onChange={(e) => handleWorkingHoursChange(day, 'open', e.target.value)}
                  />
                </div>
                <span className="time-separator">—</span>
                <div className="time-group">
                  <label>Close</label>
                  <input
                    type="time"
                    value={formData.workingHours[day].close}
                    onChange={(e) => handleWorkingHoursChange(day, 'close', e.target.value)}
                  />
                </div>
              </div>
            )}

            {formData.workingHours[day].closed && (
              <div className="closed-badge">Closed</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="form-step animate-slide-in">
      <h3 className="step-title">🎨 Card Customization</h3>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fontStyle">Font Style</label>
          <select
            id="fontStyle"
            name="fontStyle"
            value={formData.fontStyle}
            onChange={handleChange}
          >
            <option value="inter">Inter (Modern)</option>
            <option value="roboto">Roboto (Clean)</option>
            <option value="poppins">Poppins (Friendly)</option>
            <option value="montserrat">Montserrat (Professional)</option>
            <option value="lato">Lato (Classic)</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="primaryColor">Choose Your VCard Color</label>
          <div className="color-picker-group">
            <input
              type="color"
              id="primaryColor"
              name="primaryColor"
              value={formData.primaryColor}
              onChange={handleChange}
            />
            <input
              type="text"
              value={formData.primaryColor}
              onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
              placeholder="#6B6ED4"
              className="color-input"
            />
          </div>
        </div>
      </div>

      <div className="toggle-options">
        <h4>Enable/Disable Features</h4>

        <label className="toggle-option">
          <span className="toggle-label">
            <span className="toggle-icon">📱</span>
            WhatsApp Button
          </span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="enableWhatsApp"
              checked={formData.enableWhatsApp}
              onChange={handleChange}
            />
            <span className="toggle-slider"></span>
          </label>
        </label>

        <label className="toggle-option">
          <span className="toggle-label">
            <span className="toggle-icon">📞</span>
            Call Button
          </span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="enableCall"
              checked={formData.enableCall}
              onChange={handleChange}
            />
            <span className="toggle-slider"></span>
          </label>
        </label>

        <label className="toggle-option">
          <span className="toggle-label">
            <span className="toggle-icon">✉️</span>
            Email Button
          </span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="enableEmail"
              checked={formData.enableEmail}
              onChange={handleChange}
            />
            <span className="toggle-slider"></span>
          </label>
        </label>

        <label className="toggle-option">
          <span className="toggle-label">
            <span className="toggle-icon">🔗</span>
            Share Button
          </span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              name="enableShare"
              checked={formData.enableShare}
              onChange={handleChange}
            />
            <span className="toggle-slider"></span>
          </label>
        </label>
      </div>
    </div>
  );

  return (
    <div className="create-vcard-form-container">
      <div className="create-vcard-form animate-fade-in">
        <div className="form-header">
          <h2>💳 Create VCard</h2>
          <p>Generate your professional digital business card</p>
        </div>

        <div className="progress-steps">
          {[1, 2, 3].map(num => (
            <div key={num} className={`progress-step ${step >= num ? 'active' : ''}`}>
              <div className="step-circle">{num}</div>
              <span className="step-label">
                {num === 1 && 'Basic Info'}
                {num === 2 && 'Working Hours'}
                {num === 3 && 'Customization'}
              </span>
            </div>
          ))}
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="form-scroll-container">
          <form onSubmit={handleSubmit}>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {/* {step === 4 && renderStep4()} */}

            <div className="form-footer">
              {step === 1 ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  <span className="btn-icon">✕</span>
                  Cancel
                </button>
              ) : (
                <button type="button" className="btn-secondary" onClick={prevStep}>
                  ← Previous
                </button>
              )}

              {step < 3 ? (
                <button type="button" className="btn-primary" onClick={nextStep}>
                  Next →
                </button>
              ) : (
                <div className="final-actions">
                  <button
                    type="button"
                    className="btn-preview"
                    onClick={() => setShowPreview(true)}
                  >
                    👁️ Preview VCard
                  </button>

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="btn-spinner"></span>
                        Generating...
                      </>
                    ) : (
                      <>
                        <span className="btn-icon">✨</span>
                        Generate VCard
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {showPreview && (
        <VCardPreview
          data={formData}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
};

export default CreateVCardForm;