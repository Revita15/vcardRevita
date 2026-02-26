import React, { useState } from 'react';
import './DeactivateAccountForm.css';

const DeactivateAccountForm = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    reason: '',
    feedback: '',
    password: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const deactivationReasons = [
    'Taking a break from business',
    'Not getting enough customers',
    'Moving to another platform',
    'Too expensive',
    'Technical issues',
    'Privacy concerns',
    'Found a better alternative',
    'Business closed',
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
      window.location.href = '/dashboard';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:5000/api/auth/deactivate', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Account deactivated successfully' });
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/login';
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to deactivate account' });
        setShowConfirmation(false);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
      setShowConfirmation(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="deactivate-account-form-container">
      <div className="deactivate-account-form animate-fade-in">
        <div className="form-header">
          <div className="warning-icon">⚠️</div>
          <h2>Deactivate Account</h2>
          <p>We're sorry to see you go</p>
        </div>

        {message.text && (
          <div className={`message-box ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="form-scroll-container">
          {!showConfirmation ? (
            <form onSubmit={handleSubmit} className="deactivate-form">
              <div className="info-box">
                <h4>Before you go, please note:</h4>
                <ul>
                  <li>Your VCards will be hidden from public view</li>
                  <li>Customers won't be able to reach you through the platform</li>
                  <li>Your data will be retained for 30 days</li>
                  <li>You can reactivate your account within 30 days</li>
                </ul>
              </div>

              <div className="form-group">
                <label htmlFor="reason">
                  Reason for Deactivation <span className="required">*</span>
                </label>
                <select
                  id="reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a reason</option>
                  {deactivationReasons.map(reason => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="feedback">
                  Additional Feedback
                  <span className="optional">(Optional - Help us improve)</span>
                </label>
                <textarea
                  id="feedback"
                  name="feedback"
                  value={formData.feedback}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Tell us more about your experience and what we could do better..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  Confirm Your Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password to confirm"
                />
              </div>
            </form>
          ) : (
            <div className="confirmation-screen animate-scale-in">
              <div className="confirmation-icon">❗</div>
              <h3>Final Confirmation</h3>
              <p>Are you absolutely sure you want to deactivate your account?</p>

              <div className="confirmation-details">
                <div className="detail-item">
                  <strong>Reason:</strong> {formData.reason}
                </div>
                {formData.feedback && (
                  <div className="detail-item">
                    <strong>Feedback:</strong> {formData.feedback}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="form-footer">
          {!showConfirmation ? (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancel}
              >
                <span className="btn-icon">✕</span>
                Cancel
              </button>
              
              <button
                type="submit"
                className="btn-danger"
                onClick={handleSubmit}
              >
                Continue to Deactivate
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowConfirmation(false)}
                disabled={isSubmitting}
              >
                No, Keep My Account
              </button>
              
              <button
                type="button"
                className="btn-danger"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="btn-spinner"></span>
                    Deactivating...
                  </>
                ) : (
                  <>
                    Yes, Deactivate Account
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeactivateAccountForm;