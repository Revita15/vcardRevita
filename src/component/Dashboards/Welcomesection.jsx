import { useState, useEffect } from "react";
import axios from "axios";
import "./Dashboard.css";
import VCardPreview from "../Dashboards/VendorForm/VCardPreview";
import EditProfileForm from "../Dashboards/CustomerForm/EditProfileForm";
import AddInfoForm from "../Dashboards/CustomerForm/AddInfoForm";
import DeactivateAccountForm from "../Dashboards/CustomerForm/DeactivateAccountForm";

const WelcomePage = ({ role }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [activeForm, setActiveForm] = useState(null);

  // Dynamic filter options populated from DB
  const [availableStates, setAvailableStates] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  // Store full city-state mapping for cross-filtering
  const [cityStateMap, setCityStateMap] = useState([]);

  const [filters, setFilters] = useState({
    state: "",
    city: "",
    budgetMin: "",
    category: ""
  });

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const roleContent = {
    admin: {
      searchPlaceholder: "Search users, vendors, customers...",
      noResultsText: "No users found. Try adjusting your search.",
      breadcrumb: "Search All Users",
      listType: "all"
    },
    customer: {
      searchPlaceholder: "Search vendors, services, categories...",
      noResultsText: "No vendors found. Try different filters.",
      breadcrumb: "Find Vendors",
      listType: "vendor"
    },
    vendor: {
      searchPlaceholder: "Search customers...",
      noResultsText: "No customers found.",
      breadcrumb: "Find Customers",
      listType: "customer"
    }
  };

  const content = roleContent[role] || roleContent.customer;

  // ── Submenu listener ──────────────────────────────────────────────────────
  useEffect(() => {
    const handleSubmenuLoaded = (event) => {
      const id = event.detail.submenuId;
      if (["edit-profile", "add-info", "deactivate-account"].includes(id)) {
        setActiveForm(id);
      }
    };
    window.addEventListener("submenuLoaded", handleSubmenuLoaded);
    return () => window.removeEventListener("submenuLoaded", handleSubmenuLoaded);
  }, []);

  // ── On mount / role change ────────────────────────────────────────────────
  useEffect(() => {
    fetchDefaultData();
    fetchFilterOptions();
  }, [role]);

  // ── Filter cities when state changes ─────────────────────────────────────
  useEffect(() => {
    if (filters.state) {
      const citiesForState = cityStateMap
        .filter((item) => item.state === filters.state)
        .map((item) => item.city)
        .filter(Boolean);
      setFilteredCities([...new Set(citiesForState)].sort());
      setFilters((prev) => ({ ...prev, city: "" }));
    } else {
      setFilteredCities(availableCities);
    }
  }, [filters.state, cityStateMap, availableCities]);

  // ── Fetch filter options from all vendor data ─────────────────────────────
  const fetchFilterOptions = async () => {
    try {
      const token = localStorage.getItem("authToken");
      // Fetch all vendors to extract unique states/cities/categories
      const res = await axios.get(`${API_BASE_URL}/api/search`, {
        params: { userType: "vendor" },
        headers: { Authorization: `Bearer ${token}` }
      });
      const allData = res.data.data || [];
      // Only extract filter options from vendors who have VCards
      const data = allData.filter((item) => hasVCard(item));

      // Build city-state mapping for cross filtering
      const csMap = data
        .filter((d) => d.city)
        .map((d) => ({ city: d.city, state: d.state || "" }));
      setCityStateMap(csMap);

      const states = [...new Set(data.map((d) => d.state).filter(Boolean))].sort();
      const cities = [...new Set(data.map((d) => d.city).filter(Boolean))].sort();
      const categories = [
        ...new Set(data.map((d) => d.businessCategory || d.category).filter(Boolean))
      ].sort();

      setAvailableStates(states);
      setAvailableCities(cities);
      setFilteredCities(cities);
      setAvailableCategories(categories);
    } catch (err) {
      console.error("Filter options error:", err);
    }
  };

  // ── Fetch default listing ─────────────────────────────────────────────────
  const fetchDefaultData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const res = await axios.get(`${API_BASE_URL}/api/search`, {
        params: { userType: content.listType },
        headers: { Authorization: `Bearer ${token}` }
      });
      const raw = res.data.data || [];
      setSearchResults(filterVCardVendors(raw));
      setHasSearched(false);
    } catch (err) {
      console.error("Default fetch error:", err);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Search / filter ───────────────────────────────────────────────────────
  const handleSearch = async (e) => {
    e?.preventDefault();
    const isEmpty =
      !searchQuery.trim() && !filters.state && !filters.city && !filters.category;
    if (isEmpty) { fetchDefaultData(); return; }
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const params = {
        search: searchQuery,
        userType: content.listType,
        state: filters.state,
        city: filters.city,
        category: filters.category
      };
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const res = await axios.get(`${API_BASE_URL}/api/search`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      const raw = res.data.data || [];
      setSearchResults(filterVCardVendors(raw));
      setHasSearched(true);
    } catch (err) {
      console.error("Search error:", err);
      setSearchResults([]);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ state: "", city: "", budgetMin: "", category: "" });
    setSearchQuery("");
    setHasSearched(false);
    fetchDefaultData();
  };

  // ── Only show vendors who have actually created a VCard ──────────────────
  const hasVCard = (item) => {
    return (
      (item.businessName && item.businessName.trim()) ||
      (item.businessCategory && item.businessCategory.trim()) ||
      (item.designation && item.designation.trim()) ||
      (item.businessPan && item.businessPan.trim()) ||
      item.cardType === "vcard"
    );
  };

  const filterVCardVendors = (data) => {
    // Only show users/vendors who have created a VCard — applies to all roles
    return data.filter((item) => hasVCard(item));
  };

  // ── Derive display fields from a raw DB record ────────────────────────────
  const getFields = (item) => {
    const name     = item.businessName || item.fullName || item.username || item.name || "Unknown";
    const category = item.businessCategory || item.category || "Service Provider";
    const tagline  = item.businessTagline || item.description || "";
    const location = [item.shopAddress, item.city, item.state].filter(Boolean).join(", ");
    const phone    = item.contactNumber || item.contact || item.phone || "";
    const whatsapp = item.whatsappNumber || phone;
    const exp      = item.yearsExperience || item.experience || null;
    const verified = item.verified || false;
    const initials = name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    return { name, category, tagline, location, phone, whatsapp, exp, verified, initials };
  };

  // ── List row component ────────────────────────────────────────────────────
  const VendorRow = ({ item, index }) => {
    const { name, category, tagline, location, phone, whatsapp, exp, verified, initials } = getFields(item);

    return (
      <div
        className="vl-row"
        style={{ animationDelay: `${index * 55}ms` }}
        onClick={() => setSelectedCard(item)}
      >
        {/* ── Image / Avatar ── */}
        <div className="vl-img-col">
          {/* {item.profileImage || item.avatar ? (
            <img src={item.profileImage || item.avatar} alt={name} className="vl-img" />
          ) : (
            <div className="vl-avatar">
              <span>{initials}</span>
            </div>
          )} */}
          {verified && (
            <div className="vl-verified-pill">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Verified
            </div>
          )}
        </div>

        {/* ── Info ── */}
        <div className="vl-info-col">
          <div className="vl-name-row">
            {verified && (
              <svg className="vl-verified-icon" width="17" height="17" viewBox="0 0 24 24" fill="none">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#1a73e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            <h3 className="vl-name">{name}</h3>
            {item.trending && <span className="vl-trending-badge">🔥 Trending</span>}
          </div>

          <span className="vl-category-tag">{category}</span>

          {location && (
            <p className="vl-location">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {location}
            </p>
          )}

          <div className="vl-meta-row">
            <span className="vl-avail-badge">
              <span className="vl-avail-dot" />
              Available Now
            </span>
            {exp && <span className="vl-exp-text">• {exp} Years in Business</span>}
          </div>

          {tagline && <p className="vl-tagline">{tagline}</p>}
        </div>

        {/* ── Action Buttons ── */}
        <div className="vl-actions-col" onClick={(e) => e.stopPropagation()}>
          {phone && (
            <a href={`tel:${phone}`} className="vl-btn vl-btn-call">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 012 2.18 2 2 0 014 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
              </svg>
              {phone}
            </a>
          )}

          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="vl-btn vl-btn-whatsapp"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp
            </a>
          )}

          <button
            className="vl-btn vl-btn-enquiry"
            onClick={(e) => { e.stopPropagation(); setSelectedCard(item); }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
            View VCard
            <span className="vl-responds-txt">Responds Quickly</span>
          </button>
        </div>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="welcome-section">

      {/* ── Form Modals ── */}
      {activeForm === "edit-profile" && (
        <div className="form-modal-overlay" onClick={() => setActiveForm(null)}>
          <div className="form-modal-content" onClick={(e) => e.stopPropagation()}>
            <EditProfileForm onClose={() => setActiveForm(null)} />
          </div>
        </div>
      )}
      {activeForm === "add-info" && (
        <div className="form-modal-overlay" onClick={() => setActiveForm(null)}>
          <div className="form-modal-content" onClick={(e) => e.stopPropagation()}>
            <AddInfoForm onClose={() => setActiveForm(null)} />
          </div>
        </div>
      )}
      {activeForm === "deactivate-account" && (
        <div className="form-modal-overlay" onClick={() => setActiveForm(null)}>
          <div className="form-modal-content" onClick={(e) => e.stopPropagation()}>
            <DeactivateAccountForm onClose={() => setActiveForm(null)} />
          </div>
        </div>
      )}

      {/* ── Search Bar ── */}
      <section className="search-section-enhanced">
        <form onSubmit={handleSearch} className="search-form-enhanced">
          <div className="search-input-wrapper-enhanced">
            <span className="search-icon-enhanced">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </span>
            <input
              type="text"
              className="search-input-enhanced"
              placeholder={content.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn-search-enhanced">
              {loading ? "Searching…" : "Search"}
            </button>
            <button
              type="button"
              className={`btn-filter-enhanced ${showFilters ? "active" : ""}`}
              onClick={(e) => { e.preventDefault(); setShowFilters(!showFilters); }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="6" x2="20" y2="6"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
                <line x1="11" y1="18" x2="13" y2="18"/>
              </svg>
              Filters {showFilters ? "▲" : "▼"}
            </button>
          </div>
        </form>

        {/* ── Filters Panel ── */}
        {showFilters && (
          <div className="filters-panel-enhanced">
            <div className="vl-filters-grid">

              {/* State — auto-populated from DB */}
              <div className="vl-filter-group">
                <label className="vl-filter-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                  </svg>
                  State
                </label>
                <select name="state" value={filters.state} onChange={handleFilterChange} className="vl-filter-select">
                  <option value="">All States</option>
                  {availableStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* City — filtered by selected state */}
              <div className="vl-filter-group">
                <label className="vl-filter-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  City
                </label>
                <select name="city" value={filters.city} onChange={handleFilterChange} className="vl-filter-select">
                  <option value="">All Cities</option>
                  {filteredCities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Category — auto-populated from DB */}
              <div className="vl-filter-group">
                <label className="vl-filter-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                  </svg>
                  Category
                </label>
                <select name="category" value={filters.category} onChange={handleFilterChange} className="vl-filter-select">
                  <option value="">All Categories</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Budget */}
              <div className="vl-filter-group">
                <label className="vl-filter-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="1" x2="12" y2="23"/>
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                  </svg>
                  Min Budget
                </label>
                <input
                  type="number"
                  name="budgetMin"
                  placeholder="e.g. 5000"
                  value={filters.budgetMin}
                  onChange={handleFilterChange}
                  className="vl-filter-input"
                />
              </div>
            </div>

            <div className="vl-filter-actions">
              <button type="button" onClick={resetFilters} className="vl-btn-reset">
                ✕ Reset All
              </button>
              <button type="button" onClick={handleSearch} className="vl-btn-apply">
                Apply Filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ── Breadcrumb ── */}
      <div className="breadcrumb-navigation">
        <span className="breadcrumb-item">Home</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item">Dashboard</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item breadcrumb-active">{content.breadcrumb}</span>
      </div>

      {/* ── Results Section ── */}
      <section className="results-section-enhanced">
        {loading && (
          <div className="loading-state-enhanced">
            <div className="spinner-enhanced" />
            <p>Loading listings…</p>
          </div>
        )}

        {!loading && searchResults.length === 0 && (
          <div className="empty-state-enhanced">
            <span className="empty-icon-enhanced">🔍</span>
            <h3>
              {hasSearched
                ? content.noResultsText
                : `Browse ${role === "customer" ? "Featured Vendors" : role === "vendor" ? "Recent Customers" : "All Users"}`}
            </h3>
            {!hasSearched && (
              <p>Use the search bar above to find what you're looking for</p>
            )}
          </div>
        )}

        {!loading && searchResults.length > 0 && (
          <>
            <div className="results-header-enhanced">
              <h2>
                <span className="vl-result-count">{searchResults.length}</span>{" "}
                Result{searchResults.length !== 1 ? "s" : ""} Found
              </h2>
              {hasSearched && (
                <button onClick={resetFilters} className="btn-clear-enhanced">
                  Clear Search
                </button>
              )}
            </div>

            {/* JustDial-style vendor list */}
            <div className="vl-list">
              {searchResults.map((item, index) => (
                <VendorRow key={index} item={item} index={index} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-icon">
            {role === "admin" ? "⚙️" : role === "vendor" ? "💼" : "🛍️"}
          </span>
          <h1 className="hero-title">
            {role === "admin"
              ? "Welcome, Admin"
              : role === "vendor"
              ? "Welcome, Vendor"
              : "Welcome"}
          </h1>
          <p className="hero-subtitle">
            {role === "admin"
              ? "Empowering connections, managing excellence"
              : role === "vendor"
              ? "Showcase your talent, grow your business"
              : "Find the perfect service, every time"}
          </p>
        </div>
      </section>

      {/* ── VCard Preview Modal ── */}
      {selectedCard && (
        <VCardPreview data={selectedCard} onClose={() => setSelectedCard(null)} />
      )}
    </div>
  );
};

export default WelcomePage;