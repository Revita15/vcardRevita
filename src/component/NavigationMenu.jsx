import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function NavigationMenu({
  scrollToSection,
  handleLogin,
  handleRegister,
  handleDashboard,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();   // ✅ ADD THIS

  const handleSearch = () => {
    alert(`Searching for: ${searchQuery}`);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">

          <div className="logo" onClick={() => scrollToSection("home")}>
            <span className="logo-icon">💳</span>
            <span className="logo-text">VCard</span>
          </div>

          {/* <div className="nav-search hidden md:flex flex-1 mx-4">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={handleSearch}>Search</button>
          </div> */}

          <div className="nav-actions desktop-menu">
            {localStorage.getItem("authToken") ? (
              <>
                <button onClick={handleDashboard} className="btn-primary">
                  Dashboard
                </button>

                <button
                  onClick={() => navigate("/logout")}   // ✅ Now it works
                  className="logout-btn"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button onClick={handleLogin} className="btn-secondary">
                  Login
                </button>

                <button onClick={handleRegister} className="btn-primary">
                  Registration
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default NavigationMenu;