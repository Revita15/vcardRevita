import React, { useState, useEffect } from "react";
import VCardPreview from "./VCardPreview";
import "./YourVCards.css";

const YourVCards = ({ onBack }) => {
  const [vcards, setVcards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  
  useEffect(() => {
    fetchVCards();
  }, []);

  const fetchVCards = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/vcard/my`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        console.log('VCards response:', data);
        setVcards(data.cards || []);
      }
    } catch (error) {
      console.error("Error fetching VCards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      // Default navigation to dashboard
      window.location.href = "/dashboard";
    }
  };

  const handleShare = async (card) => {
    const shareUrl = `${window.location.origin}/vcard/${card.customUrl || card._id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: card.businessName,
          text: `Check out ${card.businessName}'s digital business card!`,
          url: shareUrl,
        });
      } catch (error) {
        copyToClipboard(shareUrl);
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Link copied to clipboard!");
  };

  const handleDownload = async (card) => {
    try {
      // Try to download VCard from backend
      const response = await fetch(
        `${API_BASE_URL}/api/vcard/${card._id}/download`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        // If backend endpoint doesn't exist, create VCard locally
        console.warn("Backend download endpoint not available, creating VCard locally");
        downloadVCardLocally(card);
        return;
      }

      const blob = await response.blob();
      
      // Check if response is actually a file
      if (!blob || blob.size === 0) {
        console.warn("Empty response from server, creating VCard locally");
        downloadVCardLocally(card);
        return;
      }

      // Download the VCard file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${card.businessName || 'vcard'}-${Date.now()}.vcf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert("VCard downloaded successfully!");
    } catch (error) {
      console.error("Error downloading VCard:", error);
      // Fallback to local VCard generation
      downloadVCardLocally(card);
    }
  };

  const downloadVCardLocally = (card) => {
    try {
      // Create VCard in vCard format (RFC 5322)
      const vCardContent = `BEGIN:VCARD
VERSION:3.0
FN:${card.fullName || card.businessName}
ORG:${card.businessName}
TITLE:${card.designation || ''}
TEL:${card.contactNumber || ''}
EMAIL:${card.email || ''}
URL:${card.website || ''}
NOTE:${card.businessCategory || ''}
END:VCARD`;

      // Create blob and download
      const blob = new Blob([vCardContent], { type: 'text/vcard' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${card.businessName || 'vcard'}-${Date.now()}.vcf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert("VCard downloaded successfully!");
    } catch (error) {
      console.error("Error creating VCard:", error);
      alert("Failed to download VCard. Please try again.");
    }
  };

  const handleDelete = async (cardId) => {
    if (!window.confirm("Are you sure you want to delete this VCard?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/vcard/${cardId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (response.ok) {
        setVcards(vcards.filter((card) => card._id !== cardId));
        alert("VCard deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting VCard:", error);
      alert("Failed to delete VCard. Please try again.");
    }
  };

  const handlePreview = (card) => {
    setSelectedCard(card);
    setShowPreview(true);
  };

  if (isLoading) {
    return (
      <div className="your-vcards-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your VCards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="your-vcards-page-container">
      <div className="your-vcards-container animate-fade-in">
        <div className="vcards-header">
          <div className="header-content">
            <h2>💳 Your VCards</h2>
            <p>Manage and share your digital business cards</p>
          </div>
          <button
            className="btn-back"
            onClick={handleBack}
            title="Back to Dashboard"
          >
            <span className="btn-icon">←</span>
            Back
          </button>
        </div>

        <div className="vcards-scroll-container">
          {vcards.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No VCards Yet</h3>
              <p>Create your first digital business card to get started!</p>
              {/* <button
                className="btn-primary"
                onClick={() => navigate("/create-vcard")}
              >
                + Create VCard
              </button> */}
            </div>
          ) : (
            <div className="vcards-grid">
              {vcards.map((card, index) => (
                <div
                  key={card._id}
                  className="vcard-item animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div
                    className="vcard-preview"
                    style={{
                      background:
                        card.theme === "dark"
                          ? "#1a1a1a"
                          : card.theme === "color"
                            ? card.primaryColor
                            : "#ffffff",
                      color:
                        card.theme === "dark" || card.theme === "color"
                          ? "#ffffff"
                          : "#333",
                    }}
                  >
                    <div className="vcard-badge">
                      <span className="badge-text">{card.layoutStyle}</span>
                    </div>

                    <div className="vcard-business-info">
                      <h3>{card.businessName}</h3>
                      <p>{card.businessTagline || card.businessCategory}</p>
                    </div>

                    <div className="vcard-contact-info">
                      <div className="contact-item">
                        <span className="icon">👤</span>
                        <span>{card.fullName}</span>
                      </div>
                      <div className="contact-item">
                        <span className="icon">📞</span>
                        <span>{card.contactNumber}</span>
                      </div>
                      <div className="contact-item">
                        <span className="icon">✉️</span>
                        <span>{card.email}</span>
                      </div>
                    </div>

                    <div className="vcard-stats">
                      <div className="stat">
                        <span className="stat-value">{card.views || 0}</span>
                        <span className="stat-label">Views</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{card.shares || 0}</span>
                        <span className="stat-label">Shares</span>
                      </div>
                    </div>
                  </div>

                  <div className="vcard-actions">
                    <button
                      className="action-btn preview-btn"
                      onClick={() => handlePreview(card)}
                      title="Preview"
                    >
                      <span className="icon">👁️</span>
                      Preview
                    </button>

                    <button
                      className="action-btn share-btn"
                      onClick={() => handleShare(card)}
                      title="Share"
                    >
                      <span className="icon">🔗</span>
                      Share
                    </button>

                    <button
                      className="action-btn download-btn"
                      onClick={() => handleDownload(card)}
                      title="Download"
                    >
                      <span className="icon">📥</span>
                      Download
                    </button>

                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(card._id)}
                      title="Delete"
                    >
                      <span className="icon">🗑️</span>
                      Delete
                    </button>
                  </div>

                  <div className="vcard-footer">
                    <span className="creation-date">
                      Created: {new Date(card.createdAt).toLocaleDateString()}
                    </span>
                    <span className={`status-badge ${card.status}`}>
                      {card.status === "active" ? "🟢 Active" : "🔴 Inactive"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showPreview && selectedCard && (
        <VCardPreview
          data={selectedCard}
          onClose={() => {
            setShowPreview(false);
            setSelectedCard(null);
          }}
        />
      )}
    </div>
  );
};

export default YourVCards;
