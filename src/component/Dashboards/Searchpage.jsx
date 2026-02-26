import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';
import VCardPreview from '../Dashboards/VendorForm/VCardPreview';

// API Service for fetching data
class SearchAPIService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  }

  async searchUsers(searchTerm, userType, filters) {
    try {
      const token = localStorage.getItem('authToken');
      
      const params = {
        search: searchTerm,
        userType: userType === 'all' ? 'all' : userType,
        state: filters.state,
        city: filters.city
      };

      // Remove empty parameters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      console.log('Search params:', params);

      const response = await axios.get(`${this.baseURL}/api/search`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log('Search response:', response.data);

      return {
        success: response.data.success,
        data: response.data.data || [],
        total: response.data.count || 0,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Search error:', error);
      return {
        success: false,
        data: [],
        total: 0
      };
    }
  }

  async fetchQuote() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const quotes = [
          {
            text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
            author: "Winston Churchill"
          },
          {
            text: "The only way to do great work is to love what you do.",
            author: "Steve Jobs"
          },
          {
            text: "Innovation distinguishes between a leader and a follower.",
            author: "Steve Jobs"
          },
          {
            text: "Your time is limited, don't waste it living someone else's life.",
            author: "Steve Jobs"
          },
          {
            text: "The future belongs to those who believe in the beauty of their dreams.",
            author: "Eleanor Roosevelt"
          }
        ];
        
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        resolve(randomQuote);
      }, 500);
    });
  }
}

const SearchPage = () => {
  const [role, setRole] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [userType, setUserType] = useState('all');
  const [filters, setFilters] = useState({
    budget: '',
    state: '',
    city: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState({ text: '', author: '' });
  const [selectedCard, setSelectedCard] = useState(null);

  const apiService = new SearchAPIService();

  // Available filter options
  const budgetRanges = [
    '1000-3000',
    '3000-7000',
    '5000-10000',
    '10000-20000',
    '20000+'
  ];

  const states = [
    "India",'California', 'New York', 'Texas', 'Florida', 'Illinois',
    'Massachusetts', 'Washington', 'Colorado', 'Arizona'
  ];

  useEffect(() => {
    const savedRole = localStorage.getItem('role');
    setRole(savedRole || 'customer');
    
    // Fetch initial quote
    fetchQuote();
    
    // Don't perform search on load - wait for user input
    // performSearch();
  }, []);

  const fetchQuote = async () => {
    try {
      const quoteData = await apiService.fetchQuote();
      setQuote(quoteData);
    } catch (error) {
      console.error('Error fetching quote:', error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.searchUsers(searchTerm, userType, filters);
      
      // Filter vendors to show only those with VCards created
      let filteredResults = response.data;
      if (userType === 'vendor') {
        filteredResults = response.data.filter(card => {
          // Show only if vendor has created a VCard
          // VCards must have at least one of these business-related fields
          const hasVCard = (card.businessName && card.businessName.trim()) || 
                           (card.businessCategory && card.businessCategory.trim()) || 
                           (card.designation && card.designation.trim()) || 
                           (card.businessPan && card.businessPan.trim()) ||
                           card.cardType === 'vcard';
          return hasVCard;
        });
      }
      
      setResults(filteredResults);
    } catch (error) {
      console.error('Error searching:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch();
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      budget: '',
      state: '',
      city: ''
    });
    setSearchTerm('');
    setUserType('all');
  };

  const handleCardClick = (card) => {
    setSelectedCard(card);
  };

  const closeModal = () => {
    setSelectedCard(null);
  };

  // Determine what user types can be searched based on role
  const getUserTypeOptions = () => {
    if (role === 'admin') {
      return [
        { value: 'all', label: 'All Users' },
        { value: 'vendor', label: 'Vendors' },
        { value: 'customer', label: 'Customers' }
      ];
    } else if (role === 'customer') {
      return [
        { value: 'vendor', label: 'Vendors' }
      ];
    } else if (role === 'vendor') {
      return [
        { value: 'customer', label: 'Customers' }
      ];
    }
    return [{ value: 'all', label: 'All Users' }];
  };

  return (
    <div className="search-page">
      {/* Search Bar Section */}
      <div className="search-section">
        <div className="search-container">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrapper">
              <i className="search-icon">🔍</i>
              <input
                type="text"
                className="search-input"
                placeholder={`Search ${userType === 'all' ? 'users' : userType + 's'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="user-type-select"
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
              >
                {getUserTypeOptions().map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button type="submit" className="search-btn">
                Search
              </button>
              <button
                type="button"
                className="filter-toggle-btn"
                onClick={() => setShowFilters(!showFilters)}
              >
                <i className="filter-icon">⚙️</i>
                Filters
              </button>
            </div>
          </form>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="filters-panel">
              <div className="filters-grid">
                {userType === 'vendor' && (
                  <div className="filter-group">
                    <label className="filter-label">Budget Range</label>
                    <select
                      className="filter-select"
                      value={filters.budget}
                      onChange={(e) => handleFilterChange('budget', e.target.value)}
                    >
                      <option value="">All Budgets</option>
                      {budgetRanges.map(range => (
                        <option key={range} value={range}>{range}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="filter-group">
                  <label className="filter-label">State</label>
                  <select
                    className="filter-select"
                    value={filters.state}
                    onChange={(e) => handleFilterChange('state', e.target.value)}
                  >
                    <option value="">All States</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label className="filter-label">City</label>
                  <input
                    type="text"
                    className="filter-input"
                    placeholder="Enter city..."
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                  />
                </div>

                <div className="filter-actions">
                  <button className="apply-filters-btn" onClick={performSearch}>
                    Apply Filters
                  </button>
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="breadcrumb-section">
        <div className="breadcrumb">
          <span className="breadcrumb-item">Home</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item">Dashboard</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item active">Search {userType === 'all' ? 'Users' : userType.charAt(0).toUpperCase() + userType.slice(1) + 's'}</span>
        </div>
      </div>

      {/* Results Section */}
      <div className="results-section">
        <div className="results-header">
          <h2 className="results-title">
            {loading ? 'Searching...' : `Found ${results.length} Result${results.length !== 1 ? 's' : ''}`}
          </h2>
          {results.length > 0 && !loading && (
            <p className="results-subtitle">
              Showing {userType === 'vendor' ? 'vendors with VCards' : userType === 'all' ? 'all users' : userType + 's'} 
              {searchTerm && ` matching "${searchTerm}"`}
            </p>
          )}
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Searching for results...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No Results Found</h3>
            <p>Try adjusting your search terms or filters</p>
          </div>
        ) : (
          <div className="cards-grid">
            {results.map((card, idx) => {
              // Determine type: Only show VCards for vendor search
              // A vendor has a VCard if they have business-related fields
              const isVCard = (card.businessName && card.businessName.trim()) || 
                             (card.businessCategory && card.businessCategory.trim()) || 
                             (card.designation && card.designation.trim()) ||
                             (card.businessPan && card.businessPan.trim()) ||
                             card.cardType === 'vcard';
              const cardType = isVCard ? 'vendor' : card.role;
              
              const name = isVCard ? (card.businessName || card.fullName) : (card.username || card.name);
              const email = card.email;
              const phone = card.contact || card.contactNumber || card.phone;
              const city = card.city || '';
              const state = card.state || '';
              const location = city || state ? `${city}${state ? ', ' + state : ''}` : '';
              
              return (
                <div
                  key={idx}
                  className={`vcard ${cardType}`}
                  onClick={() => handleCardClick(card)}
                >
                  <div className="vcard-header">
                    <div style={{ width: '100%', height: '200px', background: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '60px' }}>
                      {name.charAt(0).toUpperCase()}
                    </div>
                    {card.verified && (
                      <span className="verified-badge" title="Verified">✓</span>
                    )}
                  </div>
                  
                  <div className="vcard-body">
                    <h3 className="vcard-name">{name}</h3>
                    <span className={`vcard-type-badge ${cardType}`}>
                      {cardType === 'vendor' ? '🏪 Vendor' : '👤 Customer'}
                    </span>
                    
                    <div className="vcard-info">
                      {email && (
                        <div className="vcard-info-item">
                          <i className="info-icon">📧</i>
                          <span>{email}</span>
                        </div>
                      )}
                      {phone && (
                        <div className="vcard-info-item">
                          <i className="info-icon">📞</i>
                          <span>{phone}</span>
                        </div>
                      )}
                      {location && (
                        <div className="vcard-info-item">
                          <i className="info-icon">📍</i>
                          <span>{location}</span>
                        </div>
                      )}
                    </div>

                    {isVCard && (
                      <>
                        {card.businessCategory && (
                          <div className="vcard-budget">
                            <i className="budget-icon">🏷️</i>
                            <span>{card.businessCategory}</span>
                          </div>
                        )}
                        {card.businessTagline && (
                          <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                            {card.businessTagline}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="vcard-footer">
                    <button className="view-details-btn">
                      View Details →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for Card Details */}
      {selectedCard && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            
            <div className="modal-header">
              <img src={selectedCard.image} alt={selectedCard.name} className="modal-image" />
              <div className="modal-title-section">
                <h2 className="modal-title">{selectedCard.name}</h2>
                <span className={`modal-type-badge ${selectedCard.type}`}>
                  {selectedCard.type === 'vendor' ? '🏪 Vendor' : '👤 Customer'}
                </span>
                {selectedCard.verified && (
                  <span className="verified-badge-large">✓ Verified</span>
                )}
              </div>
            </div>

            <div className="modal-body">
              {selectedCard.type === 'vendor' && (
                <>
                  <p className="modal-description">{selectedCard.description}</p>
                  
                  <div className="modal-info-grid">
                    <div className="modal-info-item">
                      <strong>📧 Email:</strong>
                      <span>{selectedCard.email}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📞 Phone:</strong>
                      <span>{selectedCard.phone}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📍 Location:</strong>
                      <span>{selectedCard.city}, {selectedCard.state}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>💰 Budget:</strong>
                      <span>{selectedCard.budget}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>⭐ Rating:</strong>
                      <span>{selectedCard.rating} / 5.0</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>🌐 Website:</strong>
                      <a href={selectedCard.website} target="_blank" rel="noopener noreferrer">
                        {selectedCard.website}
                      </a>
                    </div>
                  </div>

                  <div className="modal-services">
                    <h3>Services Offered</h3>
                    <div className="services-list">
                      {selectedCard.services.map((service, idx) => (
                        <span key={idx} className="service-tag-large">{service}</span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {selectedCard.type === 'customer' && (
                <>
                  <div className="modal-info-grid">
                    <div className="modal-info-item">
                      <strong>📧 Email:</strong>
                      <span>{selectedCard.email}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📞 Phone:</strong>
                      <span>{selectedCard.phone}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📍 Location:</strong>
                      <span>{selectedCard.city}, {selectedCard.state}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📦 Total Orders:</strong>
                      <span>{selectedCard.orders}</span>
                    </div>
                    <div className="modal-info-item">
                      <strong>📅 Member Since:</strong>
                      <span>{new Date(selectedCard.joinedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button className="modal-action-btn primary">
                  {selectedCard.type === 'vendor' ? '💼 Contact Vendor' : '📧 Send Message'}
                </button>
                <button className="modal-action-btn secondary">
                  {selectedCard.type === 'vendor' ? '⭐ Add to Favorites' : '📋 View Orders'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;