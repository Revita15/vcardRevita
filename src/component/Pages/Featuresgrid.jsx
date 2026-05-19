import React, { useState } from "react";
import { useInView } from "./Features"; // same Pages folder

const FEATURES = [
  {
    icon: "💳",
    title: "Digital Business Card",
    description:
      "Create a stunning digital card that lives in the cloud. No paper, no waste — just a tap to share everything about you.",
    color: "#6366f1",
    light: "#eef2ff",
    tag: "Core",
  },
  {
    icon: "🔗",
    title: "One Link Sharing",
    description:
      "Share your entire professional identity with a single link via WhatsApp, email, QR code, or NFC tap.",
    color: "#0ea5e9",
    light: "#e0f2fe",
    tag: "Sharing",
  },
  {
    icon: "🎨",
    title: "Custom Themes",
    description:
      "Choose from dozens of beautiful themes or build your own. Your card, your brand, your personality.",
    color: "#f59e0b",
    light: "#fef3c7",
    tag: "Design",
  },
  {
    icon: "📊",
    title: "Analytics Dashboard",
    description:
      "See who viewed your card, where they came from, and which links they clicked. Real insights, real results.",
    color: "#10b981",
    light: "#d1fae5",
    tag: "Insights",
  },
  {
    icon: "📱",
    title: "Mobile First",
    description:
      "Built from the ground up for mobile. Looks stunning on every device — iPhone, Android, tablet, or desktop.",
    color: "#8b5cf6",
    light: "#ede9fe",
    tag: "Experience",
  },
  {
    icon: "🔒",
    title: "Privacy Controls",
    description:
      "Control exactly what you share and with whom. Password protect your card or make it public — you decide.",
    color: "#ef4444",
    light: "#fee2e2",
    tag: "Security",
  },
  {
    icon: "🌐",
    title: "Social Integration",
    description:
      "Connect all your social profiles — LinkedIn, Instagram, Twitter, GitHub and more — in one beautiful place.",
    color: "#06b6d4",
    light: "#cffafe",
    tag: "Social",
  },
  {
    icon: "⚡",
    title: "Instant Updates",
    description:
      "Changed your number or job title? Update once and everyone with your link sees the new info instantly.",
    color: "#f97316",
    light: "#ffedd5",
    tag: "Smart",
  },
  {
    icon: "📥",
    title: "Save to Contacts",
    description:
      "Visitors can save your details directly to their phone contacts with one tap. No typing, no mistakes.",
    color: "#14b8a6",
    light: "#ccfbf1",
    tag: "Handy",
  },
];

function FeatureCard({ feature, index }) {
  const [ref, inView] = useInView(0.1);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={`fp-card-wrap ${inView ? "fp-in-view" : ""}`}
      style={{ transitionDelay: `${index * 0.07}s` }}
    >
      <div
        className="fp-card"
        style={{
          borderColor: hovered ? feature.color : "transparent",
          boxShadow: hovered
            ? `0 24px 60px ${feature.color}22, 0 0 0 1px ${feature.color}28`
            : undefined,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span
          className="fp-card-tag"
          style={{ background: feature.light, color: feature.color }}
        >
          {feature.tag}
        </span>

        <div className="fp-card-icon-wrap" style={{ background: feature.light }}>
          {feature.icon}
        </div>

        <h3
          className="fp-card-title"
          style={{ color: hovered ? feature.color : undefined }}
        >
          {feature.title}
        </h3>

        <p className="fp-card-desc">{feature.description}</p>

        <div className="fp-card-bar" style={{ background: feature.color }} />
      </div>
    </div>
  );
}

const FeaturesGrid = () => (
  <div className="fp-grid">
    {FEATURES.map((f, i) => (
      <FeatureCard key={i} feature={f} index={i} />
    ))}
  </div>
);

export default FeaturesGrid;