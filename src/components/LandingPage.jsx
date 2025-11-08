import React, { useEffect, useState } from "react";
import "./styles/landing.css";

export default function LandingPage({ onLogin, onRegister, onDemo }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // simple animated counter to hook viewers in
    let mounted = true;
    let i = 0;
    const target = 128; // example number of reports processed
    const step = Math.ceil(target / 40);
    const t = setInterval(() => {
      if (!mounted) return;
      i += step;
      if (i >= target) {
        setCount(target);
        clearInterval(t);
      } else {
        setCount(i);
      }
    }, 25);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  return (
    <div className="landing-root">
      <div className="landing-card">
        <header className="landing-hero">
          <h1>AI Disaster Reporting</h1>
          <p className="subtitle">Help map incidents quickly. Report, verify and coordinate response with AI assistance.</p>
        </header>

        <section className="landing-body">
          <div className="left">
            <p>
              This demo lets you place and describe incidents on an interactive map, ask the assistant for
              summaries and get suggested actions. The system is designed to make reporting fast and
              trustworthy.
            </p>

            <ul className="benefits">
              <li>Fast incident reporting with location-aware suggestions</li>
              <li>AI-assisted summaries and safe triage guidance</li>
              <li>Shareable incident snapshots for responders</li>
            </ul>

            <div className="ctas">
              <button className="btn primary" onClick={() => onLogin && onLogin()}>Log in</button>
              <button className="btn" onClick={() => onRegister && onRegister()}>Create account</button>
              <button className="btn ghost" onClick={() => onDemo && onDemo()}>Try demo (guest)</button>
            </div>
          </div>

          <aside className="right">
            <div className="stat">
              <div className="stat-number">{count}</div>
              <div className="stat-label">Reports processed</div>
            </div>

            <div className="hook">
              <strong>Ready to help?</strong>
              <p>Sign up in seconds and start reporting or exploring recent incidents near you.</p>
            </div>
          </aside>
        </section>

        <footer className="landing-foot">
          <small>
            This is a demo application — do not rely on it for real emergency response. Data may be
            stored locally in your browser for demo purposes.
          </small>
        </footer>
      </div>
    </div>
  );
}
