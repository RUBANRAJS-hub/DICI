import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, RefreshCcw, Check, Lock } from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';
import './ForgotPasswordPage.css';

type Step = 'email' | 'otp-sent' | 'reset';

const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  
  const { forgotPassword, verifyOtp, resetPassword, loading, error: apiError } = useDatabase();
  const navigate = useNavigate();

  // Resend code timer countdown effect
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    try {
      await forgotPassword(email);
      setStep('otp-sent');
      setResendTimer(60); // Start cooldown timer on first send
      // Focus first OTP box automatically
      setTimeout(() => {
        document.getElementById('otp-0')?.focus();
      }, 100);
    } catch (err: any) {
      setLocalError(err.message || 'Failed to send OTP');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setLocalError('');
    
    if (value !== '' && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Jump to previous box on backspace if current is empty
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setLocalError('');
    try {
      await forgotPassword(email);
      setResendTimer(60); // Reset timer cooldown
      setOtp(['', '', '', '', '', '']); // Clear previous digits
      document.getElementById('otp-0')?.focus();
    } catch (err: any) {
      setLocalError(err.message || 'Failed to resend OTP');
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLocalError('');
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setLocalError('Please enter the 6-digit OTP code.');
      return;
    }
    try {
      await verifyOtp(email, otpCode);
      setStep('reset');
    } catch (err: any) {
      setLocalError(err.message || 'Invalid OTP');
    }
  };

  // Automatically verify when all 6 digits are filled
  useEffect(() => {
    if (otp.join('').length === 6 && step === 'otp-sent') {
      handleVerifyOtp();
    }
  }, [otp]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    try {
      await resetPassword(email, otp.join(''), newPassword);
      alert('Password reset successful! Please login with your new password.');
      navigate('/signup');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to reset password');
    }
  };

  const getBackgroundClass = () => {
    switch (step) {
      case 'otp-sent': return 'verify-email-bg';
      case 'reset': return 'reset-password-bg';
      default: return 'email-bg';
    }
  };

  return (
    <div className={`forgot-password-page ${getBackgroundClass()}`}>
      <header className="auth-header">
        <div className="logo">InternshipHub</div>
      </header>

      <div className="forgot-password-content-wrapper">
        <div className="forgot-password-container">
          
          {step === 'email' && (
            <div className="forgot-password-card">
              <div className="lock-icon-container">
                <div className="custom-lock">
                  <div className="lock-shackle"></div>
                  <div className="lock-body">
                    <div className="keyhole"></div>
                  </div>
                </div>
              </div>
              <h2 className="forgot-title">Forget your Password?</h2>
              <p className="forgot-subtitle">No worries Enter email address and we'll send you a OTP</p>
              <form onSubmit={handleEmailSubmit} className="forgot-form">
                <div className="input-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <Mail className="input-icon" size={20} />
                    <input 
                      type="email" 
                      placeholder="Enter your Email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <button type="submit" className="send-code-btn" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Code'}
                </button>
                {(localError || apiError) && <p className="error-text">{localError || apiError}</p>}
                <Link to="/signup" className="back-to-login"><RefreshCcw size={16} /> Back to login</Link>
              </form>
            </div>
          )}

          {step === 'otp-sent' && (
            <div className="forgot-password-card">
              <div className="status-icon-container">
                <div className="check-mark-wrapper">
                  <Check size={50} color="#4CAF50" strokeWidth={4} />
                </div>
              </div>
              <h2 className="forgot-title" style={{ color: '#2D58CF' }}>Reset OTP sent!</h2>
              <p className="forgot-subtitle">We've sent a password reset otp to your email.Please check your inbox and follow the instructions.</p>
              
              <div className="input-group" style={{ width: '100%' }}>
                <label>Email Address</label>
                <div className="readonly-input">
                  <Mail className="input-icon" size={20} />
                  <span>Send to : <span className="highlight-text">{email}</span></span>
                </div>
              </div>

              <div className="otp-container" style={{ width: '100%', marginTop: '20px' }}>
                <p className="otp-instruction" style={{ fontWeight: 600, color: '#4b5563', marginBottom: '10px', fontSize: '14px' }}>Enter Your Verification OTP</p>
                <div className="otp-inputs" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  {otp.map((digit, i) => (
                    <input 
                      key={i} 
                      id={`otp-${i}`} 
                      type="text" 
                      maxLength={1} 
                      value={digit} 
                      onChange={(e) => handleOtpChange(i, e.target.value)} 
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="otp-box" 
                      style={{
                        width: '45px',
                        height: '50px',
                        borderRadius: '8px',
                        border: '1.5px solid #e1e1e1',
                        textAlign: 'center',
                        fontSize: '20px',
                        fontWeight: '700',
                        outline: 'none',
                        transition: 'border-color 0.2s'
                      }}
                      disabled={loading}
                      autoComplete="off"
                    />
                  ))}
                </div>
              </div>

              <button 
                className="send-code-btn" 
                onClick={() => handleVerifyOtp()} 
                disabled={loading}
                style={{ marginTop: '20px' }}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              {(localError || apiError) && <p className="error-text">{localError || apiError}</p>}

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: '12px', marginTop: '18px' }}>
                <button 
                  className={`verify-resend-btn`}
                  onClick={handleResendOtp}
                  disabled={resendTimer > 0 || loading}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: resendTimer > 0 ? '#9ca3af' : '#2D58CF',
                    cursor: resendTimer > 0 ? 'not-allowed' : 'pointer',
                    fontWeight: 700,
                    fontSize: '15px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <RefreshCcw size={14} className={resendTimer > 0 ? 'spinning' : ''} />
                  {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                </button>

                <button 
                  className="back-to-login" 
                  onClick={() => setStep('email')}
                  style={{ marginTop: '5px' }}
                >
                  <RefreshCcw size={16} /> Back
                </button>
              </div>
            </div>
          )}

          {step === 'reset' && (
            <div className="forgot-password-card">
              <div className="reset-lock-container">
                <div className="lock-yellow-circle">
                  <Lock size={30} color="#000" />
                  <div className="rotation-indicator"></div>
                </div>
              </div>
              <h2 className="forgot-title">Reset Password</h2>
              <p className="forgot-subtitle">Create a Strong Password</p>
              <form onSubmit={handleResetPassword} className="forgot-form">
                <div className="input-group">
                  <label>New Password</label>
                  <input 
                    type="password" 
                    placeholder="Enter new password" 
                    className="standard-input" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required 
                  />
                </div>
                <div className="input-group">
                  <label>Confirm Password</label>
                  <input 
                    type="password" 
                    placeholder="Confirm new password" 
                    className="standard-input" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                  />
                </div>
                <button type="submit" className="send-code-btn" disabled={loading}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
                {(localError || apiError) && <p className="error-text">{localError || apiError}</p>}
                <button className="back-btn-simple" onClick={() => setStep('otp-sent')}><RefreshCcw size={16} /> Back</button>
              </form>
            </div>
          )}

        </div>
      </div>

      <footer className="auth-footer">
        <p>© 2026 InternshipHub | All rights reserved</p>
      </footer>
    </div>
  );
};

export default ForgotPasswordPage;
