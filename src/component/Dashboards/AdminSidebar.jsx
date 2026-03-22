import React, { useState } from 'react';
import './Dashboard.css';

class APIService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
  }

  async fetchMenuData(menuId) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const data = {
          dashboard: {
            title: 'Admin Dashboard',
            subtitle: 'Overview of system administration',
            status: 'success'
          },
          'admin-profile': {
            title: 'Admin Profile Management',
            subtitle: 'Manage admin accounts and permissions',
            status: 'success'
          },
          'vendor-profile': {
            title: 'Vendor Profile Management',
            subtitle: 'Manage vendor accounts and details',
            status: 'success'
          },
          'customer-profile': {
            title: 'Customer Profile Management',
            subtitle: 'Manage customer accounts and information',
            status: 'success'
          },
          'user-listing': {
            title: 'User Listing',
            subtitle: 'View and manage all user accounts',
            status: 'success'
          }
        };

        if (data[menuId]) {
          resolve(data[menuId]);
        } else {
          reject(new Error(`Menu item "${menuId}" not found`));
        }
      }, 400);
    });
  }
}

const AdminSidebar = ({ user = {}, isActive = false, onClose = null, onSubmenuChange = null }) => {

  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const apiService = new APIService();

  const userData = {
    name: user.name || user.username || 'Admin User',
    email: user.email || 'admin@.com',
    role: user.role || 'Admin'
  };

  const adminMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      expandable: false
    },
    {
      id: 'admin-profile',
      label: 'Admin Profile',
      icon: '👨‍💼',
      expandable: true,
      submenu: [
        { id: 'add-admin', label: 'Add Admin' },
        { id: 'update-admin', label: 'Update Admin' }
      ]
    },
    {
      id: 'vendor-profile',
      label: 'Vendor Profile',
      icon: '🏪',
      expandable: true,
      submenu: [
        { id: 'add-vendor', label: 'Add Vendor' },
        { id: 'deactivate-vendor', label: 'Deactivate Vendor' }
      ]
    },
    {
      id: 'customer-profile',
      label: 'Customer Profile',
      icon: '👤',
      expandable: true,
      submenu: [
        { id: 'add-customer', label: 'Add Customer' },
        { id: 'deactivate-customer', label: 'Deactivate Customer' }
      ]
    },
    {
      id: 'user-listing',
      label: 'User Listing',
      icon: '📋',
      expandable: true,
      submenu: [
        { id: 'admin-listing', label: 'Admin Listing' },
        { id: 'vendor-listing', label: 'Vendor Listing' },
        { id: 'customer-listing', label: 'Customer Listing' }
      ]
    }
  ];

  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  // ✅ FIXED FUNCTION
  const handleMenuClick = async (menuId, expandable) => {

    if (expandable) {
      toggleSubmenu(menuId);
      return;
    }

    setActiveMenu(menuId);

    // ✅ IMPORTANT: Show WelcomeSection when Dashboard clicked
    if (menuId === "dashboard") {
      if (onSubmenuChange) {
        onSubmenuChange(null);
      }
    } else {
      if (onSubmenuChange) {
        onSubmenuChange(menuId);
      }
    }

    // Optional API load
    try {
      await apiService.fetchMenuData(menuId);
    } catch (error) {
      console.error(error);
    }

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  const handleSubmenuClick = (submenuId) => {

    setActiveMenu(submenuId);

    if (onSubmenuChange) {
      onSubmenuChange(submenuId);
    }

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  const MenuItem = ({ item }) => (
    <div
      className={`menu-item ${activeMenu === item.id ? 'active' : ''} ${item.expandable ? 'expandable' : ''}`}
      onClick={() => handleMenuClick(item.id, item.expandable)}
    >
      <div className="menu-icon">{item.icon}</div>

      <div className="menu-label">
        {item.label}
        {item.badge && (
          <span className={`badge badge-${item.badge.type}`}>
            {item.badge.text}
          </span>
        )}
      </div>

      {item.expandable && (
        <div className={`expand-icon ${expandedMenus[item.id] ? 'expanded' : ''}`}>
          ▼
        </div>
      )}
    </div>
  );

  const Submenu = ({ items, menuId }) => (
    <div className={`submenu ${expandedMenus[menuId] ? 'active' : ''}`}>
      {items.map(item => (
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

      <div className="profile-section">
        <div className="profile-info">
          <h3 className="profile-name">{userData.name}</h3>
          <p className="profile-email">{userData.email}</p>
          <span className="profile-role admin-role">{userData.role}</span>
        </div>
      </div>

      <div className="sidebar-section">
        {adminMenuItems.map(item => (
          <div key={item.id}>
            <MenuItem item={item} />

            {item.expandable && (
              <Submenu
                items={item.submenu}
                menuId={item.id}
              />
            )}
          </div>
        ))}
      </div>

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

export default AdminSidebar;