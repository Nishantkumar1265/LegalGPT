import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../styles/Auth.css';
import { loginUser } from '../utils/api';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await loginUser(email, password);

    if (result.success) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('userId', result.userId);
      navigate('/chat');
    } else {
      alert(result.message || 'Login failed');
    }
  };

  return (
    <div className="login-page">
      <Header />
      <div className="auth-wrapper">
        <div className="auth-container">
          <h2>Login</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">Login</button>
            <p>
              Don't have an account?{' '}
              <span className="register-link" onClick={() => navigate('/register')}>
                Register
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
