// WelcomePage from "./WelcomePage";
import { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import CustomerSidebar from "./CustomerSidebar";
import VendorSidebar from "./VendorSidebar";

const AddAdminForm       = lazy(() => import("./AdminForm/Addadminform"));
const UpdateAdminForm    = lazy(() => import("./AdminForm/Updateadminform"));
const AdminListing       = lazy(() => import("./AdminForm/Adminlisting"));
const VendorListing      = lazy(() => import("./AdminForm/Vendorlisting"));
const CustomerListing    = lazy(() => import("./AdminForm/Customerlisting"));
const Adminforms         = lazy(() => import("./AdminForm/Adminforms"));
const AddVendor          = lazy(() => import("./AdminForm/AddVendor"));
const AddCustomer        = lazy(() => import("./AdminForm/AddCustomer"));
const UpdateVendor       = lazy(() => import("./AdminForm/UpdateVendor"));
const UpdateCustomer     = lazy(() => import("./AdminForm/UpdateCustomer"));
const DeactivateVendor   = lazy(() => import("./AdminForm/DeactivateVendor"));
const DeactivateCustomer = lazy(() => import("./AdminForm/DeactivateCustomer"));
const CreateVCardForm       = lazy(() => import("./VendorForm/CreateVCardForm"));
const YourVCards            = lazy(() => import("./VendorForm/YourVCards"));
const EditVendorProfileForm = lazy(() => import("./VendorForm/EditProfileForm"));
const DeactivateVendorForm  = lazy(() => import("./VendorForm/DeactivateAccountForm"));
const EditProfileForm       = lazy(() => import("./CustomerForm/EditProfileForm"));
const AddInfoForm           = lazy(() => import("./CustomerForm/AddInfoForm"));
const DeactivateAccountForm = lazy(() => import("./CustomerForm/DeactivateAccountForm"));

import "./Dashboard.css";
import WelcomePage from "./Welcomesection";

// ─── Page title / subtitle map ────────────────────────────────────────────────
const PAGE_META = {
  // Admin — sub-admin management
  "add-admin": {
    title: "Add Sub-Admin",
    subtitle: "Create a new sub-admin account with roles and permissions",
  },
  "update-admin": {
    title: "Update Admin",
    subtitle: "Search and update an existing admin account",
  },
  "admin-listing": {
    title: "Admin Listing",
    subtitle: "Browse and manage all administrator accounts",
  },
  // Admin — vendor management
  "add-vendor": {
    title: "Approve Vendors",
    subtitle: "Review and approve pending vendor registrations",
  },
  "update-vendor": {
    title: "Update Vendor",
    subtitle: "Edit and update existing vendor profiles",
  },
  "deactivate-vendor": {
    title: "Deactivate Vendor",
    subtitle: "Suspend or reactivate vendor accounts",
  },
  "vendor-listing": {
    title: "Vendor Listing",
    subtitle: "Browse and manage all registered vendors",
  },
  // Admin — customer management
  "add-customer": {
    title: "Approve Customers",
    subtitle: "Review and approve pending customer registrations",
  },
  "update-customer": {
    title: "Update Customer",
    subtitle: "Edit and update existing customer profiles",
  },
  "deactivate-customer": {
    title: "Deactivate Customer",
    subtitle: "Suspend or reactivate customer accounts",
  },
  "customer-listing": {
    title: "Customer Listing",
    subtitle: "Browse and manage all registered customers",
  },
  "admin-informs": {
    title: "Admin Information",
    subtitle: "View detailed admin reports and information",
  },
  // Vendor pages
  makeVcard: {
    title: "Create VCard",
    subtitle: "Design and publish your digital business card",
  },
  yourVcards: {
    title: "Your VCards",
    subtitle: "Manage and view all your digital business cards",
  },
  "edit-profile": {
    title: "Edit Profile",
    subtitle: "Update your profile information and preferences",
  },
  "bank-details": {
    title: "Deactivate Account",
    subtitle: "Manage your account deactivation settings",
  },
  // Customer pages
  "add-info": {
    title: "Add Information",
    subtitle: "Add or update your personal information",
  },
  "deactivate-account": {
    title: "Deactivate Account",
    subtitle: "Manage your account deactivation settings",
  },
};

const DEFAULT_META = {
  title: "Dashboard",
  subtitle: "Welcome to your Dashboard",
};

// ─── Component ────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const navigate = useNavigate();

  const role  = localStorage.getItem("role") || "";
  const token = localStorage.getItem("authToken");

  const [user,          setUser         ] = useState(null);
  const [sidebarActive, setSidebarActive] = useState(false);
  const [activeForm,    setActiveForm   ] = useState(null);

  // Derive page meta from activeForm (or default)
  const pageMeta = activeForm ? (PAGE_META[activeForm] || DEFAULT_META) : DEFAULT_META;

  // ── Auth guard ──
  useEffect(() => {
    if (!token || !role) navigate("/login");
  }, [navigate, token, role]);

  // ── Load user ──
  useEffect(() => {
    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        const parsed = JSON.parse(saved);
        setUser({
          name:  parsed.username || parsed.name || "User",
          email: parsed.email || "user@example.com",
          role:  role.charAt(0).toUpperCase() + role.slice(1),
          ...parsed,
        });
      } else {
        // Fallback: use individual fields saved by login
        setUser({
          name:  localStorage.getItem("username") || "User",
          email: localStorage.getItem("email") || "user@example.com",
          role:  role.charAt(0).toUpperCase() + role.slice(1),
        });
      }
    } catch (err) {
      console.error("Error loading user from localStorage:", err);
      // Still set user even on error so dashboard doesn't get stuck
      setUser({
        name:  localStorage.getItem("username") || "User",
        email: localStorage.getItem("email") || "user@example.com",
        role:  role.charAt(0).toUpperCase() + role.slice(1),
      });
    }
  }, [role]);

  // ── Sidebar menu event (optional legacy support) ──
  useEffect(() => {
    const handler = () => {};
    window.addEventListener("menuLoaded", handler);
    return () => window.removeEventListener("menuLoaded", handler);
  }, []);

  // ── Handlers ──
  const handleSubmenuChange = (submenuId) => setActiveForm(submenuId);
  const toggleSidebar       = () => setSidebarActive((v) => !v);
  const closeSidebar        = () => setSidebarActive(false);

  // ── Safety guards ──
  if (!token || !role) return null;

  // Ensure user has a default value if not loaded yet
  const userData = user || {
    name: localStorage.getItem("username") || "User",
    email: localStorage.getItem("email") || "user@example.com",
    role: role.charAt(0).toUpperCase() + role.slice(1),
  };

  // ── Sidebar renderer ──
  const renderSidebar = () => {
    const props = {
      user: userData,
      isActive: sidebarActive,
      onClose:  closeSidebar,
      onSubmenuChange: handleSubmenuChange,
    };
    switch (role.toLowerCase()) {
      case "admin":    return <AdminSidebar    {...props} />;
      case "customer": return <CustomerSidebar {...props} />;
      case "vendor":   return <VendorSidebar   {...props} />;
      default:         return <AdminSidebar    {...props} />;
    }
  };

  // ── Form renderer ──
  const renderForm = () => {
    const r = role.toLowerCase();

    if (r === "admin") {
      switch (activeForm) {
        // Sub-admin management
        case "add-admin":          return <Suspense fallback={null}><AddAdminForm    onCancel={() => setActiveForm(null)} /></Suspense>;
        case "update-admin":       return <Suspense fallback={null}><UpdateAdminForm onCancel={() => setActiveForm(null)} /></Suspense>;
        // Vendor management
        case "add-vendor":         return <Suspense fallback={null}><AddVendor          onBack={() => setActiveForm(null)} /></Suspense>;
        case "update-vendor":      return <Suspense fallback={null}><UpdateVendor       onBack={() => setActiveForm(null)} /></Suspense>;
        case "deactivate-vendor":  return <Suspense fallback={null}><DeactivateVendor   onBack={() => setActiveForm(null)} /></Suspense>;
        // Customer management
        case "add-customer":       return <Suspense fallback={null}><AddCustomer        onBack={() => setActiveForm(null)} /></Suspense>;
        case "update-customer":    return <Suspense fallback={null}><UpdateCustomer     onBack={() => setActiveForm(null)} /></Suspense>;
        case "deactivate-customer":return <Suspense fallback={null}><DeactivateCustomer onBack={() => setActiveForm(null)} /></Suspense>;
        // Listings
        case "admin-listing":      return <Suspense fallback={null}><AdminListing    onBack={() => setActiveForm(null)} /></Suspense>;
        case "vendor-listing":     return <Suspense fallback={null}><VendorListing   onBack={() => setActiveForm(null)} /></Suspense>;
        case "customer-listing":   return <Suspense fallback={null}><CustomerListing onBack={() => setActiveForm(null)} /></Suspense>;
        case "admin-informs":      return <Suspense fallback={null}><Adminforms      onBack={() => setActiveForm(null)} /></Suspense>;
        default: return null;
      }
    }

    if (r === "vendor") {
      switch (activeForm) {
        case "makeVcard":    return <Suspense fallback={null}><CreateVCardForm       onClose={() => setActiveForm(null)} /></Suspense>;
        case "yourVcards":   return <Suspense fallback={null}><YourVCards            onClose={() => setActiveForm(null)} /></Suspense>;
        case "edit-profile": return <Suspense fallback={null}><EditVendorProfileForm  onClose={() => setActiveForm(null)} /></Suspense>;
        case "bank-details": return <Suspense fallback={null}><DeactivateVendorForm   onClose={() => setActiveForm(null)} /></Suspense>;
        default: return null;
      }
    }

    if (r === "customer") {
      switch (activeForm) {
        case "edit-profile":       return <Suspense fallback={null}><EditProfileForm       onClose={() => setActiveForm(null)} /></Suspense>;
        case "add-info":           return <Suspense fallback={null}><AddInfoForm            onClose={() => setActiveForm(null)} /></Suspense>;
        case "deactivate-account": return <Suspense fallback={null}><DeactivateAccountForm  onClose={() => setActiveForm(null)} /></Suspense>;
        default: return null;
      }
    }

    return null;
  };

  // ────────────────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard">
      {/* ── Sidebar ── */}
      {renderSidebar()}

      {/* ── Mobile overlay ── */}
      <div
        className={`sidebar-overlay ${sidebarActive ? "active" : ""}`}
        onClick={closeSidebar}
      />

      {/* ── Mobile hamburger ── */}
      <button className="mobile-menu-toggle" onClick={toggleSidebar}>
        <i className={`bi ${sidebarActive ? "bi-x-lg" : "bi-list"}`} />
      </button>

      {/* ── Main content ── */}
      <div className="main-content">

        {/* Dynamic page header — always visible */}
        <div className="content-header dashboard-page-header">
          <h1 className="page-title">{pageMeta.title}</h1>
          <p className="page-subtitle">{pageMeta.subtitle}</p>
        </div>

        {/* Welcome section — shown only when no form is active */}
        {!activeForm && (
          <div className="content-area">
            <WelcomePage role={role.toLowerCase()} user={user} />
          </div>
        )}

        {/* Form area — shown full-width inside main-content */}
        {activeForm && (
          <div className="content-area dashboard-form-area">
            {renderForm()}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;