import MapView from "./components/MapView";
import ChatBox from "./components/ChatBox";
import LandingPage from "./components/LandingPage";
import AuthForm from "./components/AuthForm";
import "./App.css";
import { useEffect, useState } from "react";

function App() {
  // controlled collapsed state lives here so App can update layout (CSS var)
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    // If we have a token, validate it with /api/me to get the user object
    async function loadFromToken() {
      const token = localStorage.getItem('adr_token');
      if (!token) return;
      try {
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error('invalid token');
        const data = await res.json();
        setAuthUser(data.user);
      } catch (err) {
        console.warn('Failed to validate token', err);
        localStorage.removeItem('adr_token');
        localStorage.removeItem('adr_user');
      }
    }
    loadFromToken();
  }, []);

  // When collapsed the chat uses 40px; otherwise use min(30vh, 250px)
  const chatHeight = chatCollapsed ? "40px" : "min(30vh, 250px)";

  function handleLoginClick() {
    setAuthMode("login");
    setShowAuth(true);
  }

  function handleRegisterClick() {
    setAuthMode("register");
    setShowAuth(true);
  }

  function handleDemo() {
    // create a quick guest account on the server and sign in
    const random = Math.floor(Math.random() * 9000) + 1000;
    const guestName = `Guest${random}`;
    const password = `pass${random}`;
  fetch('/api/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: guestName, password }),
    })
      .then(async (r) => {
  const text = await r.text();
        let data;
        try { data = text ? JSON.parse(text) : {}; } catch (_) { throw new Error(text || 'Invalid response from server'); }
        if (!r.ok) throw new Error(data && data.error ? data.error : 'demo failed');
        try { localStorage.setItem('adr_token', data.token); localStorage.setItem('adr_user', JSON.stringify(data.user)); } catch (e) { console.warn(e); }
        setAuthUser(data.user);
      })
      .catch((err) => {
        console.warn('guest register failed', err);
      });
  }

  function handleLogout() {
    localStorage.removeItem('adr_token');
    localStorage.removeItem('adr_user');
    setAuthUser(null);
  }

  function handleAuthSuccess(user) {
    setAuthUser(user);
    setShowAuth(false);
  }

  // If the user is not authenticated show the landing page that explains the app and hooks the user in.
  if (!authUser) {
    return (
      <div className="app-root" style={{ height: "100vh", width: "100%", ['--chat-height']: chatHeight }}>
        <LandingPage onLogin={handleLoginClick} onRegister={handleRegisterClick} onDemo={handleDemo} />
        {showAuth && (
          <AuthForm mode={authMode} onSuccess={handleAuthSuccess} onClose={() => setShowAuth(false)} />
        )}
      </div>
    );
  }

  return (
    // expose --chat-height CSS var so .map-area can calculate its height responsively
    <div className="app-root" style={{ height: "100vh", width: "100%", ['--chat-height']: chatHeight }}>
      <div style={{ position: "absolute", top: 12, right: 12, zIndex: 1500 }}>
        <div style={{ background: "#fff", padding: "6px 10px", borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", display: 'flex', gap: 8, alignItems: 'center' }}>
          <small style={{ color: "#333" }}>Signed in as <strong>{authUser.username}</strong></small>
          <button className="btn" style={{ padding: '6px 8px' }} onClick={handleLogout}>Log out</button>
        </div>
      </div>

      <div className="map-area">
        <MapView />
      </div>

      <ChatBox collapsed={chatCollapsed} onToggle={() => setChatCollapsed((c) => !c)} />
    </div>
  );
}

export default App;
