import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./features.css";

// ─────────────────────────────────────────────────────────────
// Lazy loaded sections
// These files sit in the same Pages folder:
//   src/components/Pages/FeaturesGrid.jsx
//   src/components/Pages/HowItWorks.jsx
//   src/components/Pages/CtaBand.jsx
// ─────────────────────────────────────────────────────────────
const FeaturesGrid = lazy(() => import("./Featuresgrid"));
const HowItWorks   = lazy(() => import("./Howitworks "));
const CtaBand      = lazy(() => import("./Ctaband"));

// ─────────────────────────────────────────────────────────────
// Stats data
// ─────────────────────────────────────────────────────────────
const STATS = [
  { value: "50K+", label: "Active Users"  },
  { value: "1M+",  label: "Cards Shared"  },
  { value: "99%",  label: "Satisfaction"  },
  { value: "4.9★", label: "App Rating"    },
];

// ─────────────────────────────────────────────────────────────
// Shared IntersectionObserver hook
// Export so FeaturesGrid / HowItWorks can import it
// ─────────────────────────────────────────────────────────────
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

// ─────────────────────────────────────────────────────────────
// Suspense fallback spinner
// ─────────────────────────────────────────────────────────────
function SectionSkeleton() {
  return (
    <div className="fp-skeleton-wrap">
      <div className="fp-spinner" />
      <span style={{ fontSize: "0.9rem" }}>Loading...</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────
function StatCard({ stat, index }) {
  const [ref, inView] = useInView(0.2);
  return (
    <div
      ref={ref}
      className={`fp-stat-card ${inView ? "fp-in-view" : ""}`}
      style={{ transitionDelay: `${index * 0.12}s` }}
    >
      <div className="fp-stat-value">{stat.value}</div>
      <div className="fp-stat-label">{stat.label}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Features page
// ─────────────────────────────────────────────────────────────
const Features = () => {
  const navigate = useNavigate();

  return (
    <div className="features-page">

      {/* ══ HERO ══════════════════════════════════════════════ */}
      <section className="fp-hero">
        {/* Background orbs */}
        <div className="fp-hero-orb fp-hero-orb-1" />
        <div className="fp-hero-orb fp-hero-orb-2" />
        <div className="fp-hero-orb fp-hero-orb-3" />

        <div className="fp-hero-inner">
          <div className="fp-hero-badge">✨ Everything you need</div>

          <h1 className="fp-hero-title">
            Powerful Features for
            <br />
            <span className="fp-accent">Modern Networking</span>
          </h1>

          <p className="fp-hero-sub">
            Everything you need to make a lasting impression — beautifully
            designed, blazing fast, and ridiculously easy to use.
          </p>

          {/* Stats row */}
          <div className="fp-hero-stats">
            {STATS.map((s, i) => (
              <StatCard key={i} stat={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Wave divider */}
      <div className="fp-wave-wrap">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ height: 60 }}>
          <path d="M0,60 C360,0 1080,0 1440,60 L1440,60 L0,60 Z" fill="#f8f7ff" />
        </svg>
      </div>

      {/* ══ FEATURES GRID (lazy) ══════════════════════════════ */}
      <div className="fp-features-bg">
        <div className="fp-section">
          <div className="fp-section-header">
            <span className="fp-eyebrow">Features</span>
            <h2 className="fp-section-title">
              Built for professionals,
              <br />
              loved by everyone
            </h2>
            <p className="fp-section-desc">
              Every feature is thoughtfully crafted to help you connect faster,
              look better, and leave a lasting impression.
            </p>
          </div>

          <Suspense fallback={<SectionSkeleton />}>
            <FeaturesGrid />
          </Suspense>
        </div>
      </div>

      {/* ══ HOW IT WORKS (lazy) ═══════════════════════════════ */}
      <div className="fp-steps-bg">
        <div className="fp-section">
          <div className="fp-section-header">
            <span className="fp-eyebrow">How It Works</span>
            <h2 className="fp-section-title">
              Up and running
              <br />
              in 3 simple steps
            </h2>
            <p className="fp-section-desc">
              No technical skills required. Create, customize, and share your
              digital card in under 2 minutes.
            </p>
          </div>

          <Suspense fallback={<SectionSkeleton />}>
            <HowItWorks />
          </Suspense>
        </div>
      </div>

      {/* ══ CTA BAND (lazy) ═══════════════════════════════════ */}
      <Suspense fallback={<SectionSkeleton />}>
        <CtaBand onRegister={() => navigate("/register")} />
      </Suspense>

    </div>
  );
};

export default Features;