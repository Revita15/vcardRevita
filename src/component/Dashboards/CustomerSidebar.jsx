import React, { useState } from 'react';
import './Dashboard.css';

const CustomerSidebar = ({ 
  user = {}, 
  isActive = false, 
  onClose = null,
  onSubmenuChange = null
}) => {

  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [activeSubmenu, setActiveSubmenu] = useState(null);

  const userData = {
    name: user.name || 'Customer User',
    email: user.email || 'customer@example.com',
    role: user.role || 'Customer'
  };

  const customerMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '🏠',
      expandable: false
    },
    {
      id: 'my-profile',
      label: 'My Profile',
      icon: '👤',
      expandable: true,
      submenu: [
        { id: 'edit-profile', label: 'Edit Profile' },
        { id: 'add-info', label: 'Add Information' },
        { id: 'deactivate-account', label: 'Deactivate Account' }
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
  const handleMenuClick = (menuId, expandable) => {

    if (expandable) {
      toggleSubmenu(menuId);
      return;
    }

    setActiveMenu(menuId);
    setActiveSubmenu(null);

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

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  const handleSubmenuClick = (submenuId) => {

    setActiveSubmenu(submenuId);
    setActiveMenu('my-profile');

    // ✅ Send submenu to Dashboard content area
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
      <div className="menu-label">{item.label}</div>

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
          className={`submenu-item ${activeSubmenu === item.id ? 'active' : ''}`}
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
          <span className="profile-role customer-role">{userData.role}</span>
        </div>
      </div>

      {/* Menu */}
      <div className="sidebar-section">
        {customerMenuItems.map(item => (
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

export default CustomerSidebar;