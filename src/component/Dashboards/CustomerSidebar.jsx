import React, { useState } from 'react';
import './Dashboard.css';

import AddInfoForm from '../Dashboards/CustomerForm/AddInfoForm';
import DeactivateAccountForm from '../Dashboards/CustomerForm/DeactivateAccountForm';
import EditProfileForm from '../Dashboards/CustomerForm/EditProfileForm';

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
            title: 'Customer Dashboard',
            subtitle: 'Welcome to your personal dashboard',
            status: 'success'
          },
          'my-profile': {
            title: 'My Profile',
            subtitle: 'Manage your personal information',
            status: 'success'
          },
          // support: {
          //   title: 'Customer Support',
          //   subtitle: 'Get help and support',
          //   status: 'success'
          // }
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
          submenuId: submenuId,
          content: `${submenuId.replace(/-/g, ' ')} loaded successfully`,
          timestamp: new Date().toLocaleTimeString()
        });
      }, 250);
    });
  }
}

const CustomerSidebar = ({ 
  user = {}, 
  isActive = false, 
  onClose = null,
  onSubmenuChange = null   // ✅ just add this
}) => {
  const [expandedMenus, setExpandedMenus] = useState({});
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [activeSubmenu, setActiveSubmenu] = useState(null);

  const apiService = new APIService();

  const userData = {
    name: user.name || 'Customer User',
    email: user.email || 'customer@example.com',
    // avatar: user.avatar || 'CU',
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
    },
    // {
    //   id: 'wishlist',
    //   label: 'Form',
    //   icon: '📝',
    //   expandable: false
    // },
    // {
    //   id: 'support',
    //   label: 'Support & Help',
    //   icon: '💬',
    //   expandable: true,
    //   submenu: [
    //     { id: 'contact-support', label: 'Contact Support' },
    //     { id: 'faq', label: 'FAQ' }
    //   ]
    // }
  ];

  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  const handleMenuClick = (menuId, expandable) => {
    if (expandable) {
      toggleSubmenu(menuId);
    } else {
      setActiveMenu(menuId);
      setActiveSubmenu(null);
      loadMenuContent(menuId);
      if (onClose && window.innerWidth <= 768) {
        onClose();
      }
    }
  };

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

  const handleSubmenuClick = async (submenuId) => {
  try {
    setActiveSubmenu(submenuId);
    setActiveMenu('my-profile');

    // ✅ NEW: Send to Dashboard popup
    if (onSubmenuChange) {
      onSubmenuChange(submenuId);
    }

    const data = await apiService.fetchSubmenuData(submenuId);

    window.dispatchEvent(new CustomEvent('submenuLoaded', {
      detail: data
    }));

    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  } catch (error) {
    console.error('Error loading submenu:', error);
  }
};

// const handleSubmenuClick = async (submenuId) => {
 

//   try {
//     console.log("Clicked submenu:", submenuId);   // ✅ ADD THIS
//     setActiveSubmenu(submenuId);
//     setActiveMenu('my-profile');

//     // ✅ PUT THIS RIGHT HERE
//     if (onSubmenuChange) {
//       console.log("Sending to Dashboard:", submenuId); // ✅ ADD THIS
//       onSubmenuChange(submenuId);
//     }

//     const data = await apiService.fetchSubmenuData(submenuId);

//     window.dispatchEvent(
//       new CustomEvent('submenuLoaded', { detail: data })
//     );

//     if (onClose && window.innerWidth <= 768) {
//       onClose();
//     }

//   } catch (error) {
//     console.error('Error loading submenu:', error);
//   }
// };



  // const handleSubmenuClick = async (submenuId) => {
  //   try {
  //     setActiveSubmenu(submenuId);
  //     setActiveMenu('my-profile');

  //     const data = await apiService.fetchSubmenuData(submenuId);

  //     window.dispatchEvent(new CustomEvent('submenuLoaded', {
  //       detail: data
  //     }));

  //     if (onClose && window.innerWidth <= 768) {
  //       onClose();
  //     }
  //   } catch (error) {
  //     console.error('Error loading submenu:', error);
  //   }
  // };

  const MenuItem = ({ item, isActive }) => (
    <div
      className={`menu-item ${isActive ? 'active' : ''} ${item.expandable ? 'expandable' : ''}`}
      onClick={() => handleMenuClick(item.id, item.expandable)}
    >
      <div className="menu-icon">{item.icon}</div>
      <div className="menu-label">
        {item.label}
      </div>
      {item.expandable && (
        <div className={`expand-icon ${expandedMenus[item.id] ? 'expanded' : ''}`}>▼</div>
      )}
    </div>
  );

  const Submenu = ({ items, menuId }) => (
    <div className={`submenu ${expandedMenus[menuId] ? 'active' : ''}`}>
      {items && items.map(item => (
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
      
      {/* Profile Section */}
      <div className="profile-section">
        {/* <div className="profile-avatar customer-avatar">
          {userData.avatar}
        </div> */}
        <div className="profile-info">
          <h3 className="profile-name">{userData.name}</h3>
          <p className="profile-email">{userData.email}</p>
          <span className="profile-role customer-role">{userData.role}</span>
        </div>
      </div>

      {/* Menu Section */}
      <div className="sidebar-section">
        {customerMenuItems.map(item => (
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

      {/* Dynamic Content Area
      <div className="content-area">
        {activeSubmenu === 'edit-profile' && <EditProfileForm />}
        {activeSubmenu === 'add-info' && <AddInfoForm />}
        {activeSubmenu === 'deactivate-account' && <DeactivateAccountForm />}
      </div> */}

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

export default CustomerSidebar;
