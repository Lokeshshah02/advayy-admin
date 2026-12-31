import React, { useState } from 'react';
import { Activity, Lock } from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import { FeedbackBanner } from '../components/common/FeedbackBanner';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to sign in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand__badge">
            <Activity size={22} />
          </div>
          <div>
            <h1>Advayy Command</h1>
            <p className="muted">Admin Analytics &amp; Control Center</p>
          </div>
        </div>

        <div className="endpoint-pill endpoint-pill--full">
          <span className="dot dot--live" />
          <span>Backend: {API_BASE_URL}</span>
        </div>

        {error && <FeedbackBanner tone="error" message={error} />}

        <form onSubmit={handleSubmit} className="stack-form">
          <label className="field">
            <span>Admin Email</span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@advayy.com"
              className="input"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input"
              required
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn--primary btn--full">
            <Lock size={16} />
            <span>{isSubmitting ? 'Signing in...' : 'Sign In to Advayy Command'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
