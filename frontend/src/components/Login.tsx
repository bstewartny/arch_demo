import React, { useState } from 'react';
import authService from '../services/authService';
import './Login.css';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await authService.login(username, password);
      if (success) {
        onLoginSuccess();
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Welcome</h1>
          <p>Profile Manager Demo</p>
        </div>
        <div className="login-content">
          <p className="login-description">
            Please sign in to access your profile
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="login-input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="login-input"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="demo-credentials">
            <p className="demo-label">Demo Credentials:</p>
            <p className="demo-info">Username: <strong>demo</strong></p>
            <p className="demo-info">Password: <strong>demo123</strong></p>
            <hr style={{ margin: '10px 0' }} />
            <p className="demo-info">Admin: <strong>admin</strong> / <strong>demo123</strong></p>
            <p className="demo-info">User 1: <strong>user1</strong> / <strong>demo123</strong></p>
            <p className="demo-info">User 2: <strong>user2</strong> / <strong>demo123</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;