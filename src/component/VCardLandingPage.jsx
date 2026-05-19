import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationMenu from "./NavigationMenu";

const VCardLandingPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const handleRegister = () => {
    navigate("/register");
  };
  const handleDashboard = () => {
    navigate("/dashboard");
  };

  const  handleFeatures= () => {
    navigate("/features");
  };

  const handleaddform = (id) => {
    if (id === "edit-profile") {
      navigate("/dashboard/edit-profile");
    }
  };

  console.log("VCard render"); // see how many times your component renders
  return (
    <div className="vcard-landing">
      {/* Render NavigationMenu with props */}
      <NavigationMenu
        scrollToSection={scrollToSection}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleDashboard={handleDashboard}
        handleFeatures={handleFeatures}
      />

      {/* HERO SECTION */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            {/* Hero Text */}
            <div className="hero-text">
              <h1 className="hero-title">
                Your Digital Business Card,
                <span className="gradient-text"> Reimagined</span>
              </h1>
              <p className="hero-description">
                Create stunning digital business cards in minutes. Share your
                contact info, social profiles, and portfolio with a simple tap.
              </p>
              <div className="hero-buttons">
                <button className="btn-primary-large" onClick={handleRegister}>
                  Register Now
                </button>
                {/* <button className="btn-outline-large">
                  Book Appoinment
                </button> */}
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <div className="stat-number">50K+</div>
                  <div className="stat-label">Active Users</div>
                </div>
                <div className="stat">
                  <div className="stat-number">1M+</div>
                  <div className="stat-label">Cards Shared</div>
                </div>
                <div className="stat">
                  <div className="stat-number">99%</div>
                  <div className="stat-label">Satisfaction</div>
                </div>
              </div>
            </div>
            {/* Hero Image Mockup */}
            <div className="hero-image">
              <div className="phone-mockup">
                <div className="phone-screen">
                  <div className="vcard-preview">
                    <div className="vcard-header-preview">
                      <div className="avatar-preview">V-Card</div>
                      <h3 className="name-preview">
                        "Say hello the smart way"
                      </h3>
                      {/* <p className="title-preview">Product Designer</p> */}
                    </div>
                    <div className="vcard-buttons-preview">
                      <div className="vcard-btn-preview">📧 Email</div>
                      <div className="vcard-btn-preview">📞 Call</div>
                      <div className="vcard-btn-preview">🔗 Website</div>
                      <div className="vcard-btn-preview">💼 LinkedIn</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            {/* Footer Logo & Info */}
            <div className="footer-section">
              <div className="footer-logo">
                <span className="logo-icon">💳</span>
                <span className="logo-text">VCard</span>
              </div>
              <p className="footer-description">
                The modern way to share your professional identity.
              </p>
              <div className="social-links">
  <a href="#" className="social-link">
    <i className="fa-brands fa-facebook"></i>
  </a>
  <a href="#" className="social-link">
    <i className="fa-brands fa-instagram"></i>
  </a>
  <a href="#" className="social-link">
    <i className="fa-brands fa-square-x-twitter"></i>
  </a>
  <a href="#" className="social-link">
    <i className="fa-brands fa-telegram"></i>
  </a>
</div>
            </div>
            {/* Product links */}
            <div className="footer-section">
              <h4 className="footer-heading">Company</h4>
              <a onClick={handleFeatures} className="footer-link">Features</a>
              <a href="#" className="footer-link">About Us</a>
              <a href="#" className="footer-link">Our Services</a>
            </div>
            {/* Company links */}
            <div className="footer-section">
              <h4 className="footer-heading">Support Section</h4>
              <a href="#" className="footer-link">FAQ</a>
              <a href="#" className="footer-link">Help Center</a>
              <a href="#" className="footer-link">Report Issue</a>
              <a href="#" className="footer-link">Contact Us</a>
            </div>
            {/* Support links */}
            <div className="footer-section">
              <h4 className="footer-heading">Legal Section</h4>
              <a href="#" className="footer-link">
                Cookie Policy
              </a>
              <a href="#" className="footer-link">
                Privacy Policy
              </a>
              <a href="#" className="footer-link">
                Terms of Service
              </a>
              <a href="#" className="footer-link">
                Status
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 VCard. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default VCardLandingPage;