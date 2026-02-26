import React, { useState } from 'react';
import './VCardPreview.css';

const VCardPreview = ({ data, onClose }) => {
  const {
    fullName = '',
    businessName = 'Cham Cham Jewelers',
    businessCategory = 'Other',
    businessTagline = 'Gold and Silver Jewelry',
    email = 'revitasoni88@gmail.com',
    anotherEmail = 'ayush@gmail.com',
    contactNumber = '9926015661',
    alternatePhone = '',
    whatsappNumber = '',
    shopAddress = '',
    city = '',
    state = '',
    pincode = '',
    googleMapLink = '',
    websiteUrl = '',
    instagram = '',
    facebook = '',
    linkedin = '',
    aboutBusiness = 'Gold and Silver Jewelry',
    services = [{ name: 'Ornaments', price: '500000', description: 'All Type of Ornaments' }],
    workingHours = {
      monday:    { open: '09:00', close: '18:00', closed: false },
      tuesday:   { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday:  { open: '09:00', close: '18:00', closed: false },
      friday:    { open: '09:00', close: '18:00', closed: false },
      saturday:  { open: '09:00', close: '18:00', closed: false },
      sunday:    { open: '09:00', close: '18:00', closed: true },
    },
    primaryColor = '#B8860B',
    enableWhatsApp = true,
    enableCall = true,
    enableEmail = true,
    enableShare = true,
  } = data || {};

  const [activeTab, setActiveTab] = useState('about');

  const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

  const fmt = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':');
    const hr = parseInt(h, 10);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  };

  const initials = (businessName || fullName || 'VC')
    .split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

  const address = [shopAddress, city, state, pincode].filter(Boolean).join(', ');

  return (
    <div className="vcp-overlay">
      <div className="vcp-backdrop" onClick={onClose} />

      <div className="vcp-wrapper">

        {/* ── Phone shell ── */}
        <div className="vcp-phone">

          {/* Notch */}
          <div className="vcp-notch">
            <span className="vcp-time">9:41</span>
            <div className="vcp-notch-pill" />
            <span className="vcp-signal">●●●</span>
          </div>

          {/* Scrollable card content */}
          <div className="vcp-scroll">

            {/* ══ HERO ══ */}
            <div className="vcp-hero" style={{ background: `linear-gradient(160deg, ${primaryColor}ee 0%, ${primaryColor}99 60%, #111 100%)` }}>
              {/* Decorative rings */}
              <div className="vcp-ring vcp-ring1" />
              <div className="vcp-ring vcp-ring2" />

              <div className="vcp-avatar-wrap">
                <div className="vcp-avatar" style={{ borderColor: primaryColor }}>
                  {initials}
                </div>
              </div>

              <div className="vcp-hero-text">
                <h1 className="vcp-name">{businessName || 'Business Name'}</h1>
                {fullName && <p className="vcp-owner">✦ {fullName} ✦</p>}
                {businessTagline && <p className="vcp-tagline">{businessTagline}</p>}
                {businessCategory && (
                  <span className="vcp-cat-pill">{businessCategory}</span>
                )}
              </div>
            </div>

            {/* ══ CTA BUTTONS ══ */}
            <div className="vcp-cta-row">
              {enableCall && contactNumber && (
                <a href={`tel:${contactNumber}`} className="vcp-cta-btn" style={{ '--b': primaryColor }}>
                  <span className="vcp-cta-ico">📞</span>
                  <span>Call</span>
                </a>
              )}
              {enableWhatsApp && (whatsappNumber || contactNumber) && (
                <a href={`https://wa.me/${(whatsappNumber || contactNumber).replace(/\D/g,'')}`}
                   className="vcp-cta-btn vcp-cta-wa" style={{ '--b': '#25D366' }}
                   target="_blank" rel="noreferrer">
                  <span className="vcp-cta-ico">💬</span>
                  <span>WhatsApp</span>
                </a>
              )}
              {enableEmail && email && (
                <a href={`mailto:${email}`} className="vcp-cta-btn" style={{ '--b': primaryColor }}>
                  <span className="vcp-cta-ico">✉️</span>
                  <span>Email</span>
                </a>
              )}
              {enableShare && (
                <button className="vcp-cta-btn" style={{ '--b': primaryColor }}>
                  <span className="vcp-cta-ico">🔗</span>
                  <span>Share</span>
                </button>
              )}
            </div>

            {/* ══ CONTACT INFO PILLS ══ */}
            <div className="vcp-info-section">
              {contactNumber && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>📱</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Mobile</p>
                    <p className="vcp-info-value">{contactNumber}</p>
                  </div>
                </div>
              )}
              {alternatePhone && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>📞</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Alt Phone</p>
                    <p className="vcp-info-value">{alternatePhone}</p>
                  </div>
                </div>
              )}
              {email && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>✉️</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Email</p>
                    <p className="vcp-info-value">{email}</p>
                  </div>
                </div>
              )}
              {anotherEmail && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>📧</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Alt Email</p>
                    <p className="vcp-info-value">{anotherEmail}</p>
                  </div>
                </div>
              )}
              {address && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>📍</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Address</p>
                    <p className="vcp-info-value">{address}</p>
                  </div>
                </div>
              )}
              {websiteUrl && (
                <div className="vcp-info-row">
                  <div className="vcp-info-icon-wrap" style={{ background: `${primaryColor}18` }}>
                    <span>🌐</span>
                  </div>
                  <div>
                    <p className="vcp-info-label">Website</p>
                    <p className="vcp-info-value">{websiteUrl}</p>
                  </div>
                </div>
              )}
            </div>

            {/* ══ TABS ══ */}
            <div className="vcp-tabs" style={{ '--pc': primaryColor }}>
              {['about','services','hours'].map(t => (
                <button
                  key={t}
                  className={`vcp-tab-btn${activeTab === t ? ' active' : ''}`}
                  onClick={() => setActiveTab(t)}
                >
                  {t === 'about' && '📋 '}
                  {t === 'services' && '🛍 '}
                  {t === 'hours' && '⏰ '}
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* ══ ABOUT ══ */}
            {activeTab === 'about' && (
              <div className="vcp-panel">
                {aboutBusiness && (
                  <div className="vcp-about-card">
                    <p>{aboutBusiness}</p>
                  </div>
                )}
                {(instagram || facebook || linkedin) && (
                  <div className="vcp-social-section">
                    <p className="vcp-sub-heading">Follow Us</p>
                    <div className="vcp-social-grid">
                      {instagram && (
                        <a href={`https://instagram.com/${instagram}`} className="vcp-social-chip vcp-ig" target="_blank" rel="noreferrer">
                          📸 Instagram
                        </a>
                      )}
                      {facebook && (
                        <a href={`https://facebook.com/${facebook}`} className="vcp-social-chip vcp-fb" target="_blank" rel="noreferrer">
                          👥 Facebook
                        </a>
                      )}
                      {linkedin && (
                        <a href={`https://linkedin.com/in/${linkedin}`} className="vcp-social-chip vcp-li" target="_blank" rel="noreferrer">
                          💼 LinkedIn
                        </a>
                      )}
                    </div>
                  </div>
                )}
                {googleMapLink && (
                  <a href={googleMapLink} className="vcp-map-link" target="_blank" rel="noreferrer" style={{ borderColor: primaryColor, color: primaryColor }}>
                    📍 View on Google Maps
                  </a>
                )}
              </div>
            )}

            {/* ══ SERVICES ══ */}
            {activeTab === 'services' && (
              <div className="vcp-panel">
                {services.filter(s => s.name).length === 0 ? (
                  <p className="vcp-empty">No services added yet.</p>
                ) : (
                  services.filter(s => s.name).map((s, i) => (
                    <div className="vcp-service-card" key={i} style={{ '--pc': primaryColor }}>
                      <div className="vcp-service-accent" style={{ background: primaryColor }} />
                      <div className="vcp-service-body">
                        <div className="vcp-service-top">
                          <span className="vcp-service-name">{s.name}</span>
                          {s.price && (
                            <span className="vcp-service-price" style={{ background: `${primaryColor}18`, color: primaryColor }}>
                              ₹{Number(s.price).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        {s.description && <p className="vcp-service-desc">{s.description}</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ══ WORKING HOURS ══ */}
            {activeTab === 'hours' && (
              <div className="vcp-panel">
                {days.map(day => {
                  const h = workingHours[day];
                  if (!h) return null;
                  const today = new Date().toLocaleDateString('en-US',{weekday:'long'}).toLowerCase();
                  const isToday = today === day;
                  return (
                    <div className={`vcp-hours-row${h.closed ? ' vcp-day-closed' : ''}${isToday ? ' vcp-day-today' : ''}`} key={day}>
                      <div className="vcp-day-left">
                        {isToday && <span className="vcp-today-dot" style={{ background: primaryColor }} />}
                        <span className="vcp-day-name">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                        {isToday && <span className="vcp-today-label">Today</span>}
                      </div>
                      {h.closed
                        ? <span className="vcp-closed-tag">Closed</span>
                        : <span className="vcp-open-tag" style={{ color: primaryColor }}>{fmt(h.open)} – {fmt(h.close)}</span>
                      }
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className="vcp-footer">
              <p>Digital Card by <strong>VCardPro</strong></p>
            </div>

          </div>{/* end scroll */}

          {/* Bottom nav pill */}
          <div className="vcp-home-indicator" />

        </div>{/* end phone */}

        {/* Close outside */}
        <button className="vcp-close-btn" onClick={onClose}>
          ✕ Close Preview
        </button>

      </div>{/* end wrapper */}
    </div>
  );
};

export default VCardPreview;