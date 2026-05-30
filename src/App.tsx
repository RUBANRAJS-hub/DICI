import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import LandingPage from './pages/Landing/LandingPage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import SignupPage from './pages/Auth/SignupPage';
import RegisterPage from './pages/Auth/RegisterPage';
import StudentDashboard from './pages/Dashboards/StudentDashboard';
import IndustryDashboard from './pages/Dashboards/IndustryDashboard';
import AdminDashboard from './pages/Dashboards/AdminDashboard';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import VerifyEmailPage from './pages/Auth/VerifyEmailPage';
import './App.css';

function App() {
  const location = useLocation();
  
  // Define paths where we don't want the main Navbar and Footer
  const isDashboard = location.pathname.startsWith('/dashboard');
  const isAuth = location.pathname === '/signup' || location.pathname === '/register' || location.pathname === '/forgot-password' || location.pathname === '/verify-email';
  const hideMainLayout = isDashboard || isAuth;

  return (
    <div className="app-container">
      {!hideMainLayout && <Navbar />}
      
      <main style={{ paddingTop: hideMainLayout ? '0' : '6rem' }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/industry" element={<IndustryDashboard />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      
      {!hideMainLayout && (
        <footer style={{ padding: '4rem 2rem', borderTop: '1px solid var(--glass-border)', marginTop: '4rem' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>© 2026 DICI App. All rights reserved.</span>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy</a>
              <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms</a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
