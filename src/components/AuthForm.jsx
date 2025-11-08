import React, { useState } from "react";
import "./styles/landing.css";

export default function AuthForm({ mode: initialMode = "login", onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setUsername("");
    setEmail("");
    setPassword("");
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!username) {
      setError("Please enter a display name.");
      return;
    }
    if (mode === "register" && !email) {
      setError("Please provide an email for registration.");
      return;
    }
    if (!password) {
      setError("Please provide a password.");
      return;
    }
  const url = mode === 'login' ? '/api/login/' : '/api/register/';
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      })
        .then(async (r) => {
          const text = await r.text();
          let data;
          try {
            data = text ? JSON.parse(text) : {};
          } catch (parseErr) {
            const msg = text || 'Invalid response from server';
            throw new Error(msg);
          }

          if (!r.ok) throw new Error(data && data.error ? data.error : 'Auth failed');
          const user = data.user;
          const token = data.token;
          try {
            localStorage.setItem('adr_token', token);
            localStorage.setItem('adr_user', JSON.stringify(user));
          } catch (e) {
            console.warn('persist token', e);
          }
          reset();
          onSuccess && onSuccess(user);
        })
        .catch((err) => {
          setError(err.message || 'Authentication failed');
        });
  }

  return (
    <div className="auth-backdrop">
      <div className="auth-card">
        <div className="auth-header">
          <h3>{mode === "login" ? "Welcome back" : "Create your account"}</h3>
          <button className="close" onClick={() => { reset(); onClose && onClose(); }}>×</button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Display name
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your name or handle" />
          </label>

          {mode === "register" && (
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
          )}

          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <div className="auth-actions">
            <button type="submit" className="btn primary">{mode === "login" ? "Log in" : "Create account"}</button>
            <button type="button" className="btn ghost" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Switch to register" : "Switch to login"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
