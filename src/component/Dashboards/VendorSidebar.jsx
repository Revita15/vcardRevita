import React, { useState } from 'react';
import './Dashboard.css';

const VendorSidebar = ({ 
  user = {}, 
  isActive = false, 
  onClose = null,
  onSubmenuChange = null
}) => {

  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const userData = {
    name: user.name || 'Vendor User',
    email: user.email || 'vendor@example.com',
    role: user.role || 'Vendor'
  };

  const vendorMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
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

  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  // ✅ FIXED FUNCTION
  const handleMenuClick = (menuId, expandable) => {

    if (expandable) {
      toggleSubmenu(menuId);
      return;
    }

    setActiveMenu(menuId);

    // ✅ IMPORTANT: Dashboard click → show WelcomeSection
    if (menuId === "dashboard") {

      if (onSubmenuChange) {
        onSubmenuChange(null);
      }

      if (onClose && window.innerWidth <= 768) {
        onClose();
      }

      return;
    }

    // ✅ Other menu click → send menuId
    if (onSubmenuChange) {
      onSubmenuChange(menuId);
    }

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  const handleSubmenuClick = (submenuId) => {

    if (onSubmenuChange) {
      onSubmenuChange(submenuId);
    }

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  const MenuItem = ({ item, isActive }) => (
    <div
      className={`menu-item ${isActive ? 'active' : ''} ${item.expandable ? 'expandable' : ''}`}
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

      {/* Profile */}
      <div className="profile-section">
        <div className="profile-info">
          <h3 className="profile-name">{userData.name}</h3>
          <p className="profile-email">{userData.email}</p>
          <span className="profile-role vendor-role">{userData.role}</span>
        </div>
      </div>

      {/* Menu */}
      <div className="sidebar-section">
        {vendorMenuItems.map(item => (
          <div key={item.id}>
            <MenuItem
              item={item}
              isActive={activeMenu === item.id}
            />

            {item.expandable && (
              <Submenu
                items={item.submenu}
                menuId={item.id}
              />
            )}
          </div>
        ))}
      </div>

      {/* Logout */}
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