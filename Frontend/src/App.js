import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login    from "./components/Login";
import Signup   from "./components/Signup";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user,  setUser]  = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token    = localStorage.getItem("kairos_token");
    const userData = localStorage.getItem("kairos_user");
    if (token && userData) setUser(JSON.parse(userData));
    setReady(true);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem("kairos_token", token);
    localStorage.setItem("kairos_user",  JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("kairos_token");
    localStorage.removeItem("kairos_user");
    setUser(null);
  };

  if (!ready) return null;

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --gold-bright:  #f0c040;
          --gold-main:    #c9a84c;
          --gold-muted:   #8a6e2f;
          --gold-dim:     #4a3a1a;
          --dark-base:    #0a0902;
          --dark-card:    #121008;
          --dark-raised:  #1a1608;
          --dark-border:  #2a2010;
          --text-primary: #e8d5a3;
          --text-muted:   #8a7a5a;
          --text-dim:     #4a3a2a;
          --red:          #c0392b;
          --green:        #27ae60;
          --font-display: "Cinzel", serif;
          --font-body:    "Cormorant Garamond", serif;
          --font-ui:      "Lato", sans-serif;
        }

        body {
          background: var(--dark-base);
          color: var(--text-primary);
          font-family: var(--font-body);
          font-size: 17px;
          min-height: 100vh;
          -webkit-font-smoothing: antialiased;
        }

        ::-webkit-scrollbar       { width: 6px; }
        ::-webkit-scrollbar-track { background: var(--dark-base); }
        ::-webkit-scrollbar-thumb { background: var(--gold-dim); border-radius: 3px; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50%       { opacity: 1;   }
        }
      `}</style>

      <Routes>
        <Route path="/login"    element={!user ? <Login    onLogin={handleLogin} />   : <Navigate to="/" />} />
        <Route path="/signup"   element={!user ? <Signup   onLogin={handleLogin} />   : <Navigate to="/" />} />
        <Route path="/"         element={ user  ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="*"         element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}