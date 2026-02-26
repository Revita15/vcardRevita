import React, { useState } from 'react';
import './Dashboard.css';

// API Service for handling menu data
class APIService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
    this.cache = {};
  }

  async fetchMenuData(menuId) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const data = {
          dashboard: {
            title: 'Dashboard',
            subtitle: 'Main overview of your application',
            status: 'success'
          },
          'admin-profile': {
            title: 'Admin Profile',
            subtitle: 'Manage admin accounts and permissions',
            status: 'success'
          },
          'vendor-profile': {
            title: 'Vendor Profile',
            subtitle: 'Manage vendor accounts and details',
            status: 'success'
          },
          'customer-profile': {
            title: 'Customer Profile',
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
      }, 500);
    });
  }

  async fetchSubmenuData(submenuId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          content: `${submenuId} loaded successfully`,
          timestamp: new Date().toLocaleTimeString()
        });
      }, 300);
    });
  }
}

// Sidebar Component
const Sidebar = ({ user = {}, isActive = false, onClose = null }) => {
  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const apiService = new APIService();

  // User data with defaults
  const userData = {
    name: user.name || 'John Doe',
    email: user.email || 'john@example.com',
    avatar: user.avatar || 'JD',
    role: user.role || 'Admin'
  };

  // All menu items structure - Combined into single array
  const allMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      badge: { text: 'NEW', type: 'new' },
      expandable: false
    },
    {
      id: 'admin-profile',
      label: 'Admin Profile',
      icon: '👨‍💼',
      expandable: true,
      submenu: [
        { id: 'add-admin', label: 'Add profile' },
        { id: 'update-admin', label: 'Update Profile' },
        { id: 'deactive-admin', label: 'Deactive Profile' }
      ]
    },
    {
      id: 'vendor-profile',
      label: 'Vendor Profile',
      icon: '🏪',
      expandable: true,
      submenu: [
        { id: 'add-vendor', label: 'Add profile' },
        { id: 'update-vendor', label: 'Update Profile' },
        { id: 'deactive-vendor', label: 'Deactive Profile' }
      ]
    },
    {
      id: 'customer-profile',
      label: 'Customer Profile',
      icon: '👤',
      expandable: true,
      submenu: [
        { id: 'add-customer', label: 'Add profile' },
        { id: 'update-customer', label: 'Update Profile' },
        { id: 'deactive-customer', label: 'Deactive Profile' }
      ]
    },
    {
      id: 'user-listing',
      label: 'User Listing',
      icon: '📋',
      expandable: true,
      submenu: [
        { id: 'admin-listing', label: 'Admin listing' },
        { id: 'vendor-listing', label: 'Vendor Listing' },
        { id: 'customer-listing', label: 'Customer listing' }
      ]
    }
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
      loadMenuContent(menuId);
    }
  };

  // Load menu content
  const loadMenuContent = async (menuId) => {
    try {
      const data = await apiService.fetchMenuData(menuId);
      // Trigger parent component to update content if needed
      if (onClose && typeof window !== 'undefined') {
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
      const data = await apiService.fetchSubmenuData(submenuId);
      window.dispatchEvent(new CustomEvent('submenuLoaded', {
        detail: data
      }));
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
          onClick={() => handleSubmenuClick(item.id)}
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
        <div className="profile-avatar">
          {userData.avatar}
        </div>
        <div className="profile-info">
          <h3 className="profile-name">{userData.name}</h3>
          <p className="profile-email">{userData.email}</p>
          <span className="profile-role">{userData.role}</span>
        </div>
      </div>

      {/* Menu Section - Directly under profile */}
      <div className="sidebar-section">
        {allMenuItems.map(item => (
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
    </aside>
  );
};

export default Sidebar;