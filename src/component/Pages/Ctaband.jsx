import React from "react";

const CtaBand = ({ onRegister }) => (
  <section className="fp-cta">
    <div className="fp-cta-inner">
      <h2 className="fp-cta-title">Ready to make your mark?</h2>
      <p className="fp-cta-sub">
        Join 50,000+ professionals already using VCard.
      </p>
      <button className="fp-cta-btn" onClick={onRegister}>
        Create Your Free Card →
      </button>
    </div>
  </section>
);

export default CtaBand;