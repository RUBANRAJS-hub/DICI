import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Eye, EyeOff } from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';
import './LoginForm.css';

const LoginForm: React.FC = () => {
  const [loginForm, setLoginForm] = useState({ 
    email: '', 
    password: '', 
    userType: 'student' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [unverifiedInfo, setUnverifiedInfo] = useState<{ email: string; role: string } | null>(null);
  
  const { authenticateUser } = useDatabase();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setUnverifiedInfo(null);
    
    try {
      const user = await authenticateUser(
        loginForm.email,
        loginForm.password,
        loginForm.userType as 'admin' | 'industry' | 'student'
      );
      
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        switch (user.role) {
          case 'admin': navigate('/dashboard/admin'); break;
          case 'industry': navigate('/dashboard/industry'); break;
          case 'student': navigate('/dashboard/student'); break;
        }
      }
    } catch (err: any) {
      if (err.unverified) {
        setUnverifiedInfo({ email: err.email, role: err.role });
        setError('Your email is not verified. Please complete your email verification first.');
      } else {
        setError(err.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-background-overlay"></div>
      
      <div className="login-modal">
        <div className="user-type-tabs">
          <button 
            className={loginForm.userType === 'student' ? 'active' : ''} 
            onClick={() => { setLoginForm({...loginForm, userType: 'student'}); setError(''); setUnverifiedInfo(null); }}
          >
            Student
          </button>
          <button 
            className={loginForm.userType === 'admin' ? 'active' : ''} 
            onClick={() => { setLoginForm({...loginForm, userType: 'admin'}); setError(''); setUnverifiedInfo(null); }}
          >
            Admin
          </button>
          <button 
            className={loginForm.userType === 'industry' ? 'active' : ''} 
            onClick={() => { setLoginForm({...loginForm, userType: 'industry'}); setError(''); setUnverifiedInfo(null); }}
          >
            Industry
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form-content">
          <div className="input-group">
            <label>Email</label>
            <div className="input-with-icon">
              <input 
                type="email" 
                value={loginForm.email}
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                required
              />
              <Mail className="field-icon" size={20} />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-with-icon">
              <input 
                type={showPassword ? "text" : "password"} 
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                required
              />
              <div className="password-icons" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </div>
            </div>
          </div>

          <div className="forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button type="submit" className="login-btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          {error && <p className="login-error-text" style={{ marginBottom: unverifiedInfo ? '5px' : '15px' }}>{error}</p>}

          {unverifiedInfo && (
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => navigate(`/verify-email?email=${encodeURIComponent(unverifiedInfo.email)}&role=${unverifiedInfo.role}`)}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '8px',
                background: '#ffeed6',
                color: '#b25e00',
                border: '1.5px solid #ffcc80',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                marginBottom: '15px',
                textAlign: 'center',
                boxShadow: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              ✉️ Verify Your Email Now
            </button>
          )}

          <div className="register-redirect">
            New to InternshipHub? <Link to="/register">Register</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
