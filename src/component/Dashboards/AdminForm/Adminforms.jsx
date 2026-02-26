import React, { useState, useEffect } from 'react';
// import AddAdminForm from './AddAdminForm';
// import UpdateAdminForm from './UpdateAdminForm';
//import AddVendorForm from './AddVendorForm';
//import UpdateVendorForm from './UpdateVendorForm';
//import AddCustomerForm from './AddCustomerForm';
//import UpdateCustomerForm from './UpdateCustomerForm';
import AdminListing from './AdminListing';
import VendorListing from './VendorListing';
import CustomerListing from './CustomerListing';
// import './Formstyle.css';
// import './Listingstyle.css';

const AdminForms = () => {
  const [activeForm, setActiveForm] = useState(null);

  useEffect(() => {
    const handleSubmenuLoad = (event) => {
      const submenuId = event.detail.content;
      
      // Map submenu IDs to form components
      const formMapping = {
        'add admin loaded successfully': 'add-admin',
        'update admin loaded successfully': 'update-admin',
        'deactivate admin loaded successfully': 'deactivate-admin',
        'add vendor loaded successfully': 'add-vendor',
        'update vendor loaded successfully': 'update-vendor',
        'deactivate vendor loaded successfully': 'deactivate-vendor',
        'add customer loaded successfully': 'add-customer',
        'update customer loaded successfully': 'update-customer',
        'deactivate customer loaded successfully': 'deactivate-customer',
        'admin listing loaded successfully': 'admin-listing',
        'vendor listing loaded successfully': 'vendor-listing',
        'customer listing loaded successfully': 'customer-listing'
      };

      const formId = formMapping[submenuId.toLowerCase()];
      if (formId) {
        setActiveForm(formId);
      }
    };

    window.addEventListener('submenuLoaded', handleSubmenuLoad);

    return () => {
      window.removeEventListener('submenuLoaded', handleSubmenuLoad);
    };
  }, []);

  const handleClose = () => {
    setActiveForm(null);
    // Dispatch event to return to dashboard
    window.dispatchEvent(new CustomEvent('menuLoaded', {
      detail: { title: 'Admin Dashboard' }
    }));
  };

  const renderForm = () => {
    switch (activeForm) {
      case 'add-admin':
        return <AddAdminForm onCancel={handleClose} />;
      case 'update-admin':
        return <UpdateAdminForm onCancel={handleClose} />;
      case 'deactivate-admin':
        return <DeactivateAdminForm onCancel={handleClose} />;
      case 'add-vendor':
        return <AddVendorForm onCancel={handleClose} />;
      case 'update-vendor':
        return <UpdateVendorForm onCancel={handleClose} />;
      case 'deactivate-vendor':
        return <DeactivateVendorForm onCancel={handleClose} />;
      case 'add-customer':
        return <AddCustomerForm onCancel={handleClose} />;
      case 'update-customer':
        return <UpdateCustomerForm onCancel={handleClose} />;
      case 'deactivate-customer':
        return <DeactivateCustomerForm onCancel={handleClose} />;
      case 'admin-listing':
        return <AdminListing onBack={handleClose} />;
      case 'vendor-listing':
        return <VendorListing onBack={handleClose} />;
      case 'customer-listing':
        return <CustomerListing onBack={handleClose} />;
      default:
        return null;
    }
  };

  if (!activeForm) {
    return null;
  }

  return (
    <div className="admin-forms-container">
      {renderForm()}
    </div>
  );
};

export default AdminForms;