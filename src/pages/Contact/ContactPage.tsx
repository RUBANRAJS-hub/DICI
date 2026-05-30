import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';

const ContactPage = () => {
  const { sendContactMessage, loading } = useDatabase();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendContactMessage(formData);
      setFormData({ firstName: '', lastName: '', email: '', message: '' });
      alert('Message sent successfully!');
    } catch (err) {
      alert('Failed to send message. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="contact-page container animate-fadeIn" style={{ padding: '4rem 2rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>Get in <span className="gradient-text">Touch</span></h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Have questions? We're here to help you succeed.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '4rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '0.75rem' }}>
              <Mail color="var(--primary)" />
            </div>
            <div>
              <h4 style={{ margin: 0 }}>Email Us</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>support@diciapp.com</p>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '1rem', borderRadius: '0.75rem' }}>
              <Phone color="var(--secondary)" />
            </div>
            <div>
              <h4 style={{ margin: 0 }}>Call Us</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>+1 (555) 000-0000</p>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '1rem', borderRadius: '0.75rem' }}>
              <MapPin color="var(--accent)" />
            </div>
            <div>
              <h4 style={{ margin: 0 }}>Visit Us</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Innovation Hub, Tech City</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>First Name</label>
              <input required name="firstName" value={formData.firstName} onChange={handleChange} type="text" placeholder="John" style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Last Name</label>
              <input required name="lastName" value={formData.lastName} onChange={handleChange} type="text" placeholder="Doe" style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
            <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="john@example.com" style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Message</label>
            <textarea required name="message" value={formData.message} onChange={handleChange} placeholder="How can we help?" rows={4} style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white', resize: 'none' }} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '1rem' }}>
            {loading ? 'Sending...' : 'Send Message'} <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
