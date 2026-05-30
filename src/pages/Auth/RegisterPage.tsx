import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Eye, EyeOff, Shield } from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';

const RegisterPage = () => {
  const [activeTab, setActiveTab] = useState<'Student' | 'Admin' | 'Industry'>('Student');
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    username: '',
    name: '', // Represents Full Name for Student/Admin, or Company Name for Industry
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [validationError, setValidationError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { registerUser, loading, error: apiError } = useDatabase();
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData({
      ...formData,
      [field]: value
    });
    setValidationError('');
  };

  // Client side validation
  const validateForm = () => {
    const { username, name, email, password, confirmPassword } = formData;

    if (!username.trim() || !name.trim() || !email.trim() || !password || !confirmPassword) {
      return 'All fields are required.';
    }

    // Username validation (alphanumeric plus underscores/dots/dashes, 3-20 chars)
    const usernameRegex = /^[a-zA-Z0-9_.-]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return 'Username must be 3 to 20 characters and contain only letters, numbers, underscores, dots, or dashes.';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address.';
    }

    // Password validation (min 8 chars, containing letters and numbers)
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      return 'Password must contain both letters and numbers.';
    }

    // Password match validation
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }

    return null;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMsg('');

    const error = validateForm();
    if (error) {
      setValidationError(error);
      return;
    }

    try {
      const role = activeTab.toLowerCase();
      
      // We map "name" to role-specific fields
      const additionalData: any = {};
      if (role === 'student') {
        const nameParts = formData.name.trim().split(' ');
        additionalData.firstName = nameParts[0] || formData.username;
        additionalData.lastName = nameParts.slice(1).join(' ') || '';
      } else if (role === 'industry') {
        additionalData.companyName = formData.name.trim();
      }

      await registerUser(
        formData.username.trim(),
        formData.email.trim(),
        formData.password,
        role
      );

      setSuccessMsg('Registration successful! Redirecting to email verification...');
      
      // Redirect to verification screen after 1.5 seconds
      setTimeout(() => {
        navigate(`/verify-email?email=${encodeURIComponent(formData.email.trim())}&role=${role}`);
      }, 1500);

    } catch (err: any) {
      // API error handled by hook and displayed using apiError
    }
  };

  return (
    <div className="register-page" style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', 
      display: 'flex', 
      flexDirection: 'column',
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* Top Banner */}
      <div style={{ 
        background: 'linear-gradient(90deg, #4f46e5 0%, #6366f1 100%)', 
        color: 'white', 
        textAlign: 'center', 
        padding: '0.75rem', 
        fontWeight: 600,
        boxShadow: '0 4px 15px rgba(79, 70, 229, 0.15)',
        letterSpacing: '0.5px'
      }}>
        ✨ Upskill and land your Dream Career with InternshipHub
      </div>

      <div style={{ flex: 1, display: 'flex', position: 'relative', overflow: 'hidden' }}>
        {/* Background Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '60%',
          height: '100%',
          background: 'url("https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.85
        }} />
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '60%',
          height: '100%',
          background: 'linear-gradient(to right, rgba(245,247,250,1) 0%, rgba(245,247,250,0.1) 100%)',
          zIndex: 0
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', width: '100%', padding: '2rem' }}>
          <div className="glass-card" style={{ 
            width: '100%', 
            maxWidth: '480px', 
            padding: '2.5rem 2rem', 
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.4)',
            borderRadius: '1.25rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.12)'
          }}>
            <h2 style={{ color: '#1f2937', marginBottom: '0.25rem', textAlign: 'center', fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.5px' }}>InternshipHub</h2>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#6b7280', fontSize: '0.9rem' }}>
              Create your account to get started
            </div>

            {/* Role Tabs */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.75rem', borderBottom: '2px solid #f3f4f6' }}>
              {(['Student', 'Admin', 'Industry'] as const).map(role => (
                <button
                  key={role}
                  onClick={() => {
                    setActiveTab(role);
                    setValidationError('');
                  }}
                  style={{
                    padding: '0.75rem 1.25rem',
                    border: 'none',
                    background: 'none',
                    color: activeTab === role ? '#4f46e5' : '#9ca3af',
                    fontWeight: 700,
                    cursor: 'pointer',
                    borderBottom: activeTab === role ? '3px solid #4f46e5' : '3px solid transparent',
                    transition: 'all 0.2s',
                    fontSize: '0.95rem'
                  }}
                >
                  {role}
                </button>
              ))}
            </div>

            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Username Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Username</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Enter unique username" 
                    value={formData.username}
                    onChange={(e) => handleInputChange('username', e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: 'white', color: '#1f2937', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s' }} 
                    required
                  />
                  <Shield size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                </div>
              </div>

              {/* Name Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {activeTab === 'Industry' ? 'Company Name' : 'Full Name'}
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder={activeTab === 'Industry' ? 'e.g. Acme Corporation' : 'Your full name'} 
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: 'white', color: '#1f2937', fontSize: '0.95rem', outline: 'none' }} 
                    required
                  />
                  <User size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                </div>
              </div>

              {/* Email Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="email" 
                    placeholder="email@example.com" 
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: 'white', color: '#1f2937', fontSize: '0.95rem', outline: 'none' }} 
                    required
                  />
                  <Mail size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                </div>
              </div>

              {/* Password Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="•••••••• (Min 8 chars, letters & numbers)" 
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: 'white', color: '#1f2937', fontSize: '0.95rem', outline: 'none' }} 
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#6366f1', display: 'flex', alignItems: 'center' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', background: 'white', color: '#1f2937', fontSize: '0.95rem', outline: 'none' }} 
                    required
                  />
                </div>
              </div>

              {/* Success & Error alerts */}
              {validationError && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, background: '#fef2f2', padding: '0.6rem 0.8rem', borderRadius: '0.375rem', border: '1px solid #fee2e2', textAlign: 'center' }}>
                  ⚠️ {validationError}
                </div>
              )}
              {apiError && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, background: '#fef2f2', padding: '0.6rem 0.8rem', borderRadius: '0.375rem', border: '1px solid #fee2e2', textAlign: 'center' }}>
                  ⚠️ {apiError}
                </div>
              )}
              {successMsg && (
                <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 600, background: '#ecfdf5', padding: '0.6rem 0.8rem', borderRadius: '0.375rem', border: '1px solid #d1fae5', textAlign: 'center' }}>
                  ✅ {successMsg}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading || !!successMsg}
                style={{ 
                  justifyContent: 'center', 
                  padding: '0.9rem', 
                  marginTop: '0.5rem', 
                  fontSize: '1rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
                  cursor: (loading || !!successMsg) ? 'not-allowed' : 'pointer',
                  opacity: (loading || !!successMsg) ? 0.8 : 1
                }}
              >
                {loading ? 'Processing...' : 'Register'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8rem', color: '#6b7280' }}>
              By registering as a {activeTab.toLowerCase()}, you agree to our <Link to="#" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 600 }}>terms & conditions</Link>
            </p>

            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: '#374151', fontWeight: 600 }}>
              Already registered? <Link to="/signup" style={{ color: '#4f46e5', textDecoration: 'none', borderBottom: '1.5px solid transparent' }}>Sign In</Link>
            </p>
          </div>

          <div style={{ flex: 1, paddingLeft: '4rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: '#1f2937', zIndex: 1 }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1.15, color: '#1e1b4b', marginBottom: '1.5rem' }}>
              Find the perfect <br/><span style={{ color: '#4f46e5', background: 'linear-gradient(120deg, #818cf8 0%, #4f46e5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>internship match</span>
            </h1>
            <p style={{ fontSize: '1.1rem', color: '#4b5563', maxWidth: '480px', lineHeight: 1.6, marginBottom: '2rem' }}>
              InternshipHub helps students upskill and connect with 2,00,000+ industry leading companies globally. Discover your career path today.
            </p>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <div>
                <h4 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1f2937', margin: 0 }}>200k+</h4>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>Partner Firms</p>
              </div>
              <div style={{ borderLeft: '1px solid #d1d5db' }}></div>
              <div>
                <h4 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1f2937', margin: 0 }}>95%</h4>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>Hiring Success</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
