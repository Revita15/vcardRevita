import React from "react";
import { useInView } from "./Features"; // same Pages folder

const STEPS = [
  {
    num: "1",
    title: "Sign Up Free",
    desc: "Create your account in seconds. No credit card required, no hidden fees.",
  },
  {
    num: "2",
    title: "Build Your Card",
    desc: "Add your info, pick a theme, and connect your social profiles with ease.",
  },
  {
    num: "3",
    title: "Share Everywhere",
    desc: "Share your link, QR code, or tap via NFC — your card reaches anyone, instantly.",
  },
];

function StepCard({ step, index }) {
  const [ref, inView] = useInView(0.1);

  return (
    <div
      ref={ref}
      className={`fp-step ${inView ? "fp-in-view" : ""}`}
      style={{ transitionDelay: `${index * 0.15}s` }}
    >
      <div className="fp-step-num">{step.num}</div>
      <h3 className="fp-step-title">{step.title}</h3>
      <p className="fp-step-desc">{step.desc}</p>
    </div>
  );
}

const HowItWorks = () => (
  <div className="fp-steps">
    {STEPS.map((s, i) => (
      <StepCard key={i} step={s} index={i} />
    ))}
  </div>
);

export default HowItWorks;