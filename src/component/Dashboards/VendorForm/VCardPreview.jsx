import React, { useState, useEffect } from "react";
import "./VCardPreview.css";
import axios from "axios";

// ✅ localStorage helpers — keyed by userId (stable across logins, not token)
const getUserId = () => localStorage.getItem("userId") || "";
const getLikedKey = (cardId) => `vcard_liked_${cardId}_${getUserId()}`;

const readLiked = (cardId, fallback) => {
  try {
    const val = localStorage.getItem(getLikedKey(cardId));
    if (val === null) return fallback;
    return val === "true";
  } catch { return fallback; }
};
const writeLiked = (cardId, liked) => {
  try { localStorage.setItem(getLikedKey(cardId), String(liked)); } catch {}
};

const VCardPreview = ({ data, onClose, onLikeUpdate }) => {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const {
    fullName,
    businessName,
    businessCategory,
    businessTagline,
    email,
    anotherEmail,
    contactNumber,
    alternatePhone,
    whatsappNumber,
    shopAddress,
    city,
    state,
    pincode,
    googleMapLink,
    websiteUrl,
    instagram,
    facebook,
    linkedin,
    aboutBusiness,
    services,
    workingHours,
    primaryColor,
    enableWhatsApp,
    enableCall,
    enableEmail,
    enableShare,
  } = data || {};

  const [activeTab, setActiveTab] = useState("about");
  const [copied, setCopied] = useState(false);

  // ✅ Always trust server value (data.liked) as the source of truth on mount
  const [liked, setLiked] = useState(data?.liked || false);
  const [likesCount, setLikesCount] = useState(data?.likesCount || 0);

  // ✅ Sync whenever the card data changes (e.g. after login, reopen)
  useEffect(() => {
    if (data?._id) {
      // Server value takes priority; fall back to localStorage only if server sends nothing
      const serverLiked = data?.liked;
      if (serverLiked !== undefined) {
        setLiked(serverLiked);
        writeLiked(data._id, serverLiked); // keep localStorage in sync
      } else {
        setLiked(readLiked(data._id, false));
      }
      setLikesCount(data?.likesCount || 0);
    }
  }, [data?._id, data?.liked, data?.likesCount]);

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const fmt = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hr = parseInt(h, 10);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  };

  const initials = (businessName || fullName || "")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const address = [shopAddress, city, state, pincode]
    .filter(Boolean)
    .join(", ");
  const color = primaryColor || "#6C63FF";

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // ✅ LIKE / UNLIKE
  const handleLike = async () => {
    const newLiked = !liked;
    const newCount = newLiked
      ? likesCount + 1
      : Math.max(0, likesCount - 1);

    // Optimistic update
    setLiked(newLiked);
    setLikesCount(newCount);

    try {
      const res = await axios.put(
        `${API_URL}/api/vcard/like/${data._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );

      // Use server's confirmed values
      setLiked(res.data.liked);
      setLikesCount(res.data.likesCount);
      writeLiked(data._id, res.data.liked); // ✅ persist with stable userId key

      if (onLikeUpdate) {
        onLikeUpdate(data._id, res.data.liked, res.data.likesCount);
      }
    } catch (error) {
      console.error("Like error:", error);
      // Revert optimistic update on failure
      setLiked(liked);
      setLikesCount(likesCount);
    }
  };

  const today = new Date()
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase();

  return (
    <div className="vcp-overlay" onClick={onClose}>
      <div className="vcp-card" onClick={(e) => e.stopPropagation()}>
        {/* ══ HERO ══ */}
        <div
          className="vcp-hero"
          style={{
            background: `linear-gradient(135deg, ${color} 0%, ${color}cc 60%, #0f0c29 100%)`,
          }}
        >
          <div className="vcp-hero-blob" style={{ background: color }} />
          {/* Close */}
          <button className="vcp-close" onClick={onClose}>
            ✕
          </button>

          {/* Avatar + text */}
          <div className="vcp-hero-body">
            <div className="vcp-avatar">{initials || "?"}</div>
            <div className="vcp-hero-text">
              {businessName && <h1 className="vcp-name">{businessName}</h1>}
              {fullName && <p className="vcp-owner">{fullName}</p>}
              {businessTagline && (
                <p className="vcp-tagline">"{businessTagline}"</p>
              )}
              <div className="vcp-pills">
                {businessCategory && (
                  <span className="vcp-pill">{businessCategory}</span>
                )}
                {(city || state) && (
                  <span className="vcp-pill vcp-pill-loc">
                    📍 {[city, state].filter(Boolean).join(", ")}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="vcp-actions">
            {enableCall && contactNumber && (
              <a
                href={`tel:${contactNumber}`}
                className="vcp-btn vcp-btn-solid"
                style={{
                  background: "rgba(255,255,255,0.22)",
                  borderColor: "rgba(255,255,255,0.35)",
                }}
              >
                📞 <span>Call</span>
              </a>
            )}
            {enableWhatsApp && (whatsappNumber || contactNumber) && (
              <a
                href={`https://wa.me/${(whatsappNumber || contactNumber).replace(/\D/g, "")}`}
                className="vcp-btn vcp-btn-wa"
                target="_blank"
                rel="noreferrer"
              >
                💬 <span>WhatsApp</span>
              </a>
            )}
            {enableEmail && email && (
              <a
                href={`mailto:${email}`}
                className="vcp-btn vcp-btn-solid"
                style={{
                  background: "rgba(255,255,255,0.22)",
                  borderColor: "rgba(255,255,255,0.35)",
                }}
              >
                ✉️ <span>Email</span>
              </a>
            )}
            {enableShare && (
              <button
                className="vcp-btn vcp-btn-solid"
                style={{
                  background: "rgba(255,255,255,0.22)",
                  borderColor: "rgba(255,255,255,0.35)",
                }}
                onClick={handleShare}
              >
                {copied ? "✅" : "🔗"}{" "}
                <span>{copied ? "Copied!" : "Share"}</span>
              </button>
            )}

            {/* ✅ LIKE BUTTON — always visible, red when liked */}
            <button
              className="vcp-btn vcp-btn-solid"
              onClick={handleLike}
              style={{
                background: liked ? "#ff4757" : "rgba(255,255,255,0.22)",
                borderColor: liked ? "#ff4757" : "rgba(255,255,255,0.35)",
                transition: "background 0.2s, border-color 0.2s",
              }}
            >
              {liked ? "❤️" : "🤍"}{" "}
              <span>{liked ? `Liked (${likesCount})` : `Like (${likesCount})`}</span>
            </button>
          </div>
        </div>

        {/* ══ MAIN CONTENT ══ */}
        <div className="vcp-content">
          {/* ── Contact sidebar ── */}
          <aside className="vcp-sidebar">
            <div className="vcp-section">
              <p className="vcp-sec-title">Contact</p>
              {contactNumber && (
                <a href={`tel:${contactNumber}`} className="vcp-info-row">
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    📱
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Mobile</p>
                    <p className="vcp-info-val">{contactNumber}</p>
                  </div>
                </a>
              )}
              {alternatePhone && (
                <a href={`tel:${alternatePhone}`} className="vcp-info-row">
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    📞
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Alt Phone</p>
                    <p className="vcp-info-val">{alternatePhone}</p>
                  </div>
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="vcp-info-row">
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    ✉️
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Email</p>
                    <p className="vcp-info-val">{email}</p>
                  </div>
                </a>
              )}
              {anotherEmail && (
                <a href={`mailto:${anotherEmail}`} className="vcp-info-row">
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    📧
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Alt Email</p>
                    <p className="vcp-info-val">{anotherEmail}</p>
                  </div>
                </a>
              )}
              {address && (
                <div className="vcp-info-row">
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    📍
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Address</p>
                    <p className="vcp-info-val">{address}</p>
                  </div>
                </div>
              )}
              {websiteUrl && (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="vcp-info-row"
                >
                  <span
                    className="vcp-info-icon"
                    style={{ background: `${color}18`, color }}
                  >
                    🌐
                  </span>
                  <div>
                    <p className="vcp-info-lbl">Website</p>
                    <p className="vcp-info-val">{websiteUrl}</p>
                  </div>
                </a>
              )}
            </div>

            {/* Social */}
            {(instagram || facebook || linkedin) && (
              <div className="vcp-section">
                <p className="vcp-sec-title">Social</p>
                <div className="vcp-socials">
                  {instagram && (
                    <a
                      href={`https://instagram.com/${instagram}`}
                      className="vcp-social vcp-ig"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>📸</span> Instagram
                    </a>
                  )}
                  {facebook && (
                    <a
                      href={`https://facebook.com/${facebook}`}
                      className="vcp-social vcp-fb"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>👥</span> Facebook
                    </a>
                  )}
                  {linkedin && (
                    <a
                      href={`https://linkedin.com/in/${linkedin}`}
                      className="vcp-social vcp-li"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>💼</span> LinkedIn
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Map */}
            {googleMapLink && (
              <a
                href={googleMapLink}
                className="vcp-map-btn"
                target="_blank"
                rel="noreferrer"
                style={{ borderColor: color, color }}
              >
                📍 View on Google Maps
              </a>
            )}
          </aside>

          {/* ── Tab panel ── */}
          <div className="vcp-tabs-wrap">
            <div className="vcp-tabbar" style={{ "--c": color }}>
              {[
                { key: "about", icon: "◈", label: "About" },
                { key: "services", icon: "◇", label: "Services" },
                { key: "hours", icon: "⏰", label: "Hours" },
              ].map((t) => (
                <button
                  key={t.key}
                  className={`vcp-tab ${activeTab === t.key ? "vcp-tab-active" : ""}`}
                  style={
                    activeTab === t.key
                      ? { color, borderBottomColor: color }
                      : {}
                  }
                  onClick={() => setActiveTab(t.key)}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>

            {activeTab === "about" && (
              <div className="vcp-panel">
                {aboutBusiness ? (
                  <div className="vcp-about">{aboutBusiness}</div>
                ) : (
                  <div className="vcp-empty">
                    <span>◈</span>
                    <p>No information added yet.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "services" && (
              <div className="vcp-panel">
                {!services || services.filter((s) => s.name).length === 0 ? (
                  <div className="vcp-empty">
                    <span>◇</span>
                    <p>No services added yet.</p>
                  </div>
                ) : (
                  <div className="vcp-svc-grid">
                    {services
                      .filter((s) => s.name)
                      .map((s, i) => (
                        <div key={i} className="vcp-svc-card">
                          <div
                            className="vcp-svc-bar"
                            style={{ background: color }}
                          />
                          <div className="vcp-svc-body">
                            <div className="vcp-svc-top">
                              <span className="vcp-svc-name">{s.name}</span>
                              {s.price && (
                                <span
                                  className="vcp-svc-price"
                                  style={{ background: `${color}18`, color }}
                                >
                                  ₹{Number(s.price).toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                            {s.description && (
                              <p className="vcp-svc-desc">{s.description}</p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "hours" && (
              <div className="vcp-panel">
                {!workingHours ? (
                  <div className="vcp-empty">
                    <span>⏰</span>
                    <p>No working hours added yet.</p>
                  </div>
                ) : (
                  <div className="vcp-hours">
                    {days.map((day) => {
                      const h = workingHours[day];
                      if (!h) return null;
                      const isToday = today === day;
                      return (
                        <div
                          key={day}
                          className={`vcp-day-row ${h.closed ? "vcp-closed" : ""} ${isToday ? "vcp-today" : ""}`}
                          style={isToday ? { borderLeftColor: color } : {}}
                        >
                          <div className="vcp-day-left">
                            {isToday && (
                              <span
                                className="vcp-dot"
                                style={{ background: color }}
                              />
                            )}
                            <span className="vcp-day-name">
                              {day.charAt(0).toUpperCase() + day.slice(1)}
                            </span>
                            {isToday && (
                              <span
                                className="vcp-today-tag"
                                style={{ background: `${color}20`, color }}
                              >
                                Today
                              </span>
                            )}
                          </div>
                          {h.closed ? (
                            <span className="vcp-closed-tag">Closed</span>
                          ) : (
                            <span className="vcp-open-tag" style={{ color }}>
                              {fmt(h.open)} — {fmt(h.close)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ══ FOOTER ══ */}
        <div className="vcp-footer">
          Digital Card by <strong>VCard</strong>
        </div>
      </div>
    </div>
  );
};

export default VCardPreview;