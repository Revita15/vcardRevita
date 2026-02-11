// NavigationMenu.jsx
import React, { useState } from 'react';

function NavigationMenu({
  scrollToSection,
  handleLogin,
  handleRegister,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = () => {
    alert(`Searching for: ${searchQuery}`);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">

          {/* Logo */}
          <div className="logo" onClick={() => scrollToSection('home')}>
            <span className="logo-icon">💳</span>
            <span className="logo-text">VCard</span>
          </div>

          {/* Desktop Search Bar */}
          <div className="nav-search hidden md:flex flex-1 mx-4">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={handleSearch}>Search</button>
          </div>

          {/* Desktop Action Buttons */}
          <div className="nav-actions desktop-menu">
            <button onClick={handleLogin} className="btn-secondary">
              Login
            </button>
            <button onClick={handleRegister} className="btn-primary">
              Registration
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default NavigationMenu;
