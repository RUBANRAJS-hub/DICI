import { Target, Users, Award } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="about-page container animate-fadeIn" style={{ padding: '4rem 2rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>Our <span className="gradient-text">Mission</span></h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto' }}>
          We are dedicated to revolutionizing the way students and industries interact, 
          creating a seamless ecosystem for innovation and professional growth.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <Target color="var(--primary)" size={32} />
          </div>
          <h3>Innovation First</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Pushing the boundaries of what's possible in educational collaboration.</p>
        </div>
        <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(168, 85, 247, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <Users color="var(--secondary)" size={32} />
          </div>
          <h3>Community Driven</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Built for the community, by the community of future leaders.</p>
        </div>
        <div className="glass-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(236, 72, 153, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <Award color="var(--accent)" size={32} />
          </div>
          <h3>Excellence</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Ensuring the highest standards in project quality and mentorship.</p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
