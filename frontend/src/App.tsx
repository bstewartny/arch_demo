import React, { useEffect, useState } from 'react';
import authService from './services/authService';
import Login from './components/Login';
import Profile from './components/Profile';
import './App.css';

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Setup axios interceptors for auth
    authService.setupAxiosInterceptors();

    // Check if user is already authenticated
    const isAuth = authService.isAuthenticated();
    setAuthenticated(isAuth);
    setLoading(false);
  }, []);

  const handleLoginSuccess = () => {
    setAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {!authenticated ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Profile onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;