import { ArrowRight, Shield, Zap, CheckCircle } from 'lucide-react';
import heroBg from '../../assets/hero_bg.png';
import feature1 from '../../assets/feature1.png';
import feature2 from '../../assets/feature2.png';

const LandingPage = () => {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero" style={{ 
        position: 'relative', 
        minHeight: '80vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '4rem 2rem',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.3,
          zIndex: -1,
          filter: 'blur(40px)'
        }} />
        
        <div className="container" style={{ textAlign: 'center', maxWidth: '900px' }}>
          <div className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
            <span style={{ 
              background: 'rgba(99, 102, 241, 0.1)', 
              color: 'var(--primary)', 
              padding: '0.5rem 1rem', 
              borderRadius: '2rem', 
              fontSize: '0.875rem', 
              fontWeight: 600,
              border: '1px solid var(--primary)'
            }}>
              ✨ Welcome to the Future of Industry Collaboration
            </span>
            <h1 style={{ fontSize: '4.5rem', marginTop: '1.5rem', marginBottom: '1.5rem', lineHeight: 1.1 }}>
              Connecting Students, <br />
              <span className="gradient-text">Industries & Excellence</span>
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
              DICI App bridge the gap between academic brilliance and industrial innovation. 
              Empowering the next generation of professionals.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
              <button className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
                Join as Student <ArrowRight size={20} />
              </button>
              <button className="btn" style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', color: 'var(--text)', padding: '1rem 2rem', fontSize: '1.125rem' }}>
                For Industries
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '8rem 2rem' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', marginBottom: '8rem' }}>
            <div className="animate-fadeIn">
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Innovative <span className="gradient-text">Learning Paths</span></h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginBottom: '2rem' }}>
                Our platform provides students with direct access to real-world industrial projects, 
                mentorship, and career opportunities that define the future.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle color="var(--primary)" size={20} /> Real-time Project Tracking</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle color="var(--primary)" size={20} /> Direct Industry Mentorship</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle color="var(--primary)" size={20} /> Certified Skills Validation</li>
              </ul>
            </div>
            <div className="glass-card" style={{ padding: '1rem', overflow: 'hidden' }}>
              <img src={feature1} alt="Feature 1" style={{ width: '100%', borderRadius: 'calc(var(--radius) - 0.5rem)', display: 'block' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div className="glass-card" style={{ padding: '1rem', overflow: 'hidden', order: 2 }}>
              <img src={feature2} alt="Feature 2" style={{ width: '100%', borderRadius: 'calc(var(--radius) - 0.5rem)', display: 'block' }} />
            </div>
            <div className="animate-fadeIn" style={{ order: 1 }}>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Industry <span className="gradient-text">Insights</span></h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginBottom: '2rem' }}>
                Get a competitive edge with data-driven insights and direct connection to top-tier 
                talent looking for industrial challenges.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <Zap color="var(--accent)" style={{ marginBottom: '1rem' }} />
                  <h4>Fast Hiring</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Find the perfect match in days, not weeks.</p>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <Shield color="var(--secondary)" style={{ marginBottom: '1rem' }} />
                  <h4>Secure Collaboration</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Protected environment for project sharing.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '8rem 2rem', textAlign: 'center' }}>
        <div className="container glass-card" style={{ padding: '4rem 2rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.1))' }}>
          <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>Ready to <span className="gradient-text">Transform?</span></h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
            Join thousands of students and industries already collaborating on the DICI platform.
          </p>
          <button className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.25rem' }}>
            Create Your Account
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
