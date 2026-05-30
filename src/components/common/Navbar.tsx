import { Link, NavLink } from 'react-router-dom';
import { Layout, LogIn } from 'lucide-react';

const Navbar = () => {

  return (
    <nav className="navbar glass-card" style={{ 
      position: 'fixed', 
      top: '1rem', 
      left: '50%', 
      transform: 'translateX(-50%)', 
      width: '95%', 
      maxWidth: '1200px', 
      zIndex: 1000,
      padding: '0.75rem 1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'inherit' }}>
        <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
          <Layout size={24} color="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'Outfit' }}>DICI <span className="gradient-text">APP</span></span>
      </Link>

      <div className="nav-links" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <NavLink to="/" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 })}>Home</NavLink>
        <NavLink to="/about" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 })}>About</NavLink>
        <NavLink to="/contact" style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 })}>Contact</NavLink>
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link to="/signup" className="btn" style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'var(--text)' }}>
          <LogIn size={18} /> Sign In
        </Link>
        <Link to="/register" className="btn btn-primary">
          Get Started
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
