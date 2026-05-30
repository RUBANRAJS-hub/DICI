import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Mail, RefreshCcw, Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';
import './VerifyEmailPage.css';

const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const role = searchParams.get('role') || 'student';
  
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  
  const { verifyEmail, resendVerificationCode, loading, error: apiError } = useDatabase();
  const navigate = useNavigate();
  
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Resend countdown timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs[0].current?.focus();
  }, []);

  const handleOtpChange = (index: number, value: string) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;
    if (value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setLocalError('');

    // Auto-advance to next input
    if (value !== '' && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace to focus previous input
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLocalError('');
    setSuccessMsg('');

    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setLocalError('Please enter the complete 6-digit verification code.');
      return;
    }

    try {
      await verifyEmail(email, otpCode);
      setSuccessMsg('Account verified successfully! Redirecting to login...');
      
      // Clear inputs
      setOtp(['', '', '', '', '', '']);
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/signup');
      }, 2000);
    } catch (err: any) {
      setLocalError(err.message || 'Verification failed. Please check the code.');
    }
  };

  // Automatically submit when all 6 digits are filled
  useEffect(() => {
    if (otp.join('').length === 6) {
      handleVerify();
    }
  }, [otp]);

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setLocalError('');
    setSuccessMsg('');

    try {
      await resendVerificationCode(email, role);
      setSuccessMsg('A new verification code has been sent to your email.');
      setResendTimer(60); // 60 seconds rate limit countdown
      inputRefs[0].current?.focus();
    } catch (err: any) {
      setLocalError(err.message || 'Failed to resend code. Please try again.');
    }
  };

  return (
    <div className="verify-email-page">
      <div className="verify-background-overlay"></div>
      
      <header className="verify-auth-header">
        <div className="verify-logo">InternshipHub</div>
      </header>

      <div className="verify-email-content-wrapper">
        <div className="verify-email-container">
          
          <div className="verify-email-card glass-morphism animate-fade-in">
            {successMsg && otp.join('').length === 0 ? (
              <div className="verify-success-check">
                <div className="verify-check-circle scale-up">
                  <Check size={40} color="#10B981" strokeWidth={3} />
                </div>
              </div>
            ) : (
              <div className="verify-mail-circle-container pulse">
                <Mail size={36} color="#fff" />
              </div>
            )}

            <h2 className="verify-title">Verify Your Email</h2>
            <p className="verify-subtitle">
              We've sent a 6-digit verification code to <br/>
              <span className="verify-email-highlight">{email || 'your email'}</span>
            </p>

            <form onSubmit={handleVerify} className="verify-form">
              <div className="verify-otp-container">
                <label className="verify-otp-label">Enter Verification Code</label>
                <div className="verify-otp-inputs">
                  {otp.map((digit, i) => (
                    <input 
                      key={i} 
                      ref={inputRefs[i]}
                      type="text" 
                      maxLength={1} 
                      value={digit} 
                      onChange={(e) => handleOtpChange(i, e.target.value)} 
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className={`verify-otp-box ${digit ? 'filled' : ''} ${localError ? 'error-pulse' : ''}`}
                      disabled={loading || !!successMsg && otp.join('').length === 0}
                      autoComplete="off"
                    />
                  ))}
                </div>
              </div>

              {localError && (
                <div className="verify-alert-error">
                  <AlertTriangle size={16} />
                  <span>{localError}</span>
                </div>
              )}

              {apiError && !localError && (
                <div className="verify-alert-error">
                  <AlertTriangle size={16} />
                  <span>{apiError}</span>
                </div>
              )}

              {successMsg && (
                <div className="verify-alert-success">
                  <ShieldCheck size={16} />
                  <span>{successMsg}</span>
                </div>
              )}

              <button 
                type="submit" 
                className="verify-submit-btn" 
                disabled={loading || !!successMsg && otp.join('').length === 0}
              >
                {loading ? 'Verifying...' : 'Confirm Code'}
              </button>
            </form>

            <div className="verify-actions">
              <button 
                className={`verify-resend-btn ${resendTimer > 0 ? 'disabled' : ''}`}
                onClick={handleResend}
                disabled={resendTimer > 0 || loading}
              >
                <RefreshCcw size={14} className={resendTimer > 0 ? 'spinning' : ''} /> 
                {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Resend Code'}
              </button>
              
              <Link to="/signup" className="verify-back-link">
                Back to Sign In
              </Link>
            </div>
          </div>

        </div>
      </div>

      <footer className="verify-auth-footer">
        <p>© 2026 InternshipHub | All rights reserved</p>
      </footer>
    </div>
  );
};

export default VerifyEmailPage;
