import React, { useState, useEffect } from 'react';
import EditProfileForm from './EditProfileForm';
import CreateVCardForm from './CreateVCardForm';
import DeactivateAccountForm from './DeactivateAccountForm';
import YourVCards from './YourVCards';
import './VendorForms.css';

const VendorForms = ({ activeForm = 'edit-profile' }) => {
  const [currentForm, setCurrentForm] = useState(activeForm);
  const [isLoading, setIsLoading] = useState(false);
  const [vendorData, setVendorData] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const handleSubmenuClick = (event) => {
      const submenuContent = event.detail?.content;
      if (submenuContent) {
        if (submenuContent.includes('Edit Profile')) {
          setCurrentForm('edit-profile');
        } else if (submenuContent.includes('Deactive')) {
          setCurrentForm('deactivate');
        }
      }
    };

    const handleMenuClick = (event) => {
      if (event.detail?.title === 'Create VCard') {
        setCurrentForm('create-vcard');
      } else if (event.detail?.title === 'Your VCards') {
        setCurrentForm('your-vcards');
      }
    };

    window.addEventListener('submenuLoaded', handleSubmenuClick);
    window.addEventListener('menuLoaded', handleMenuClick);

    return () => {
      window.removeEventListener('submenuLoaded', handleSubmenuClick);
      window.removeEventListener('menuLoaded', handleMenuClick);
    };
  }, []);

  useEffect(() => {
    fetchVendorData();
  }, []);

  const fetchVendorData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/vendor/profile`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Extract user data and merge with vendor-specific fields
        if (data.success && data.user) {
          setVendorData(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching vendor data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderForm = () => {
    switch (currentForm) {
      case 'edit-profile':
        return <EditProfileForm vendorData={vendorData} onUpdate={fetchVendorData} />;
      case 'create-vcard':
        return <CreateVCardForm vendorData={vendorData} />;
      case 'deactivate':
        return <DeactivateAccountForm />;
      case 'your-vcards':
        return <YourVCards />;
      default:
        return <EditProfileForm vendorData={vendorData} onUpdate={fetchVendorData} />;
    }
  };

  if (isLoading && !vendorData) {
    return (
      <div className="vendor-forms-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading vendor data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-forms-container">
      {renderForm()}
    </div>
  );
};

export default VendorForms;