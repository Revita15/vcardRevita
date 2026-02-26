import React, { useState } from 'react';
import './Dashboard.css';
import EditInfoForm from '../Dashboards/VendorForm/EditProfileForm';
import DeactivateAccountForm from '../Dashboards/VendorForm/DeactivateAccountForm';
import CreateVCardForm from './VendorForm/CreateVCardForm';
import VCardPreview from './VendorForm/VCardPreview';
import VendorForm from './VendorForm/VendorForms';
import YourVCards from './VendorForm/YourVCards';


// API Service for handling menu data
class APIService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
  }

  async fetchMenuData(menuId) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const data = {
          dashboard: {
            title: 'Vendor Dashboard',
            subtitle: 'Manage your store and products',
            status: 'success'
          },
          'my-profile': {
            title: 'Vendor Profile',
            subtitle: 'Manage your vendor information',
            status: 'success'
          },
          'products': {
            title: 'Product Management',
            subtitle: 'Manage your product catalog',
            status: 'success'
          },
        };

        if (data[menuId]) {
          resolve(data[menuId]);
        } else {
          reject(new Error(`Menu item "${menuId}" not found`));
        }
      }, 400);
    });
  }

  async fetchSubmenuData(submenuId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          content: `${submenuId.replace(/-/g, ' ')} loaded successfully`,
          timestamp: new Date().toLocaleTimeString()
        });
      }, 250);
    });
  }
}

const VendorSidebar = ({ 
  user = {}, 
  isActive = false, 
  onClose = null,
  onSubmenuChange
}) => {

  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const apiService = new APIService();

  // ✅ FIXED: was incorrectly referencing undefined `data.user.*`
  //           now correctly uses the `user` prop passed from Dashboard
  const userData = {
    name: user.name || 'Vendor User',
    email: user.email || 'vendor@example.com',
    role: user.role || 'Vendor'
  };

  // Vendor-specific menu items
  const vendorMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      badge: { text: 'NEW', type: 'new' },
      expandable: false
    },
    {
      id: 'my-profile',
      label: 'My Profile',
      icon: '🏪',
      expandable: true,
      submenu: [
        { id: 'edit-profile', label: 'Edit Profile' },
        { id: 'bank-details', label: 'Deactivate' },
      ]
    },
    {
      id: 'makeVcard',
      label: 'Create VCard',
      icon: '💳',
      expandable: false
    },
    {
      id: 'yourVcards',
      label: 'Your VCards',
      icon: '💳',
      expandable: false
    },
  ];

  // Toggle submenu
  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  // Handle menu item click
  const handleMenuClick = (menuId, expandable) => {
    if (expandable) {
      toggleSubmenu(menuId);
    } else {
      setActiveMenu(menuId);

      if (onSubmenuChange) {
        onSubmenuChange(menuId);
      }

      window.dispatchEvent(
        new CustomEvent('submenuLoaded', {
          detail: { submenuId: menuId }
        })
      );

      loadMenuContent(menuId);

      if (onClose && window.innerWidth <= 768) {
        onClose();
      }
    }
  };

  // Load menu content via API
  const loadMenuContent = async (menuId) => {
    try {
      const data = await apiService.fetchMenuData(menuId);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('menuLoaded', {
          detail: data
        }));
      }
    } catch (error) {
      console.error('Error loading menu:', error);
    }
  };

  // Handle submenu item click
  const handleSubmenuClick = async (submenuId) => {
    try {
      if (onSubmenuChange) {
        onSubmenuChange(submenuId);
      }

      await apiService.fetchSubmenuData(submenuId);

      window.dispatchEvent(
        new CustomEvent('submenuLoaded', {
          detail: { submenuId: submenuId }
        })
      );

      if (onClose && window.innerWidth <= 768) {
        onClose();
      }

    } catch (error) {
      console.error('Error loading submenu:', error);
    }
  };

  // Menu Item Component
  const MenuItem = ({ item, isActive }) => (
    <div
      className={`menu-item ${isActive ? 'active' : ''} ${item.expandable ? 'expandable' : ''}`}
      onClick={() => handleMenuClick(item.id, item.expandable)}
    >
      <div className="menu-icon">{item.icon}</div>
      <div className="menu-label">
        {item.label}
        {item.badge && <span className={`badge badge-${item.badge.type}`}>{item.badge.text}</span>}
      </div>
      {item.expandable && (
        <div className={`expand-icon ${expandedMenus[item.id] ? 'expanded' : ''}`}>▼</div>
      )}
    </div>
  );

  // Submenu Component
  const Submenu = ({ items, menuId }) => (
    <div className={`submenu ${expandedMenus[menuId] ? 'active' : ''}`}>
      {items && items.map(item => (
        <div
          key={item.id}
          className="submenu-item"
          onClick={(e) => {
            e.stopPropagation();
            handleSubmenuClick(item.id);
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );

  return (
    <aside className={`sidebar ${isActive ? 'active' : ''}`}>
      {/* Profile Section */}
      <div className="profile-section">
        <div className="profile-info">
          <h3 className="profile-name">{userData.name}</h3>
          <p className="profile-email">{userData.email}</p>
          <span className="profile-role vendor-role">{userData.role}</span>
        </div>
      </div>

      {/* Menu Section */}
      <div className="sidebar-section">
        {vendorMenuItems.map(item => (
          <div key={item.id}>
            <MenuItem
              item={item}
              isActive={activeMenu === item.id}
            />
            {item.expandable && item.submenu && (
              <Submenu
                items={item.submenu}
                menuId={item.id}
              />
            )}
          </div>
        ))}
      </div>

      {/* Logout Button */}
      <div className="sidebar-footer">
        <button 
          className="logout-btn"
          onClick={() => {
            localStorage.clear();
            window.location.href = '/login';
          }}
        >
          <span className="logout-icon">🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default VendorSidebar;