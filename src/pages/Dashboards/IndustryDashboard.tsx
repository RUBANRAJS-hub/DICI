import React, { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useDatabase } from '../../hooks/useDatabase';
import { useNavigate } from 'react-router-dom';
import { 
  Home, Briefcase, FileText, BarChart2, MessageSquare, 
  User, LogOut, Bell, Search, Search as SearchIcon, Calendar, 
  Globe, Send, Clock, ChevronRight, Edit2, ChevronDown, Trash2, Download, ArrowLeft, ArrowRight, Mail, Phone
} from 'lucide-react';

const IndustryDashboard = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  useState(() => {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      navigate('/signup');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'industry') {
      navigate('/');
      return;
    }
  });

  const [activeItem, setActiveItem] = useState('Dashboard');
  const [setUpStep, setSetUpStep] = useState(1);
  const [postStep, setPostStep] = useState(1);
  const [selectedChat, setSelectedChat] = useState('Technova Solutions');

  const { getAllInternships, getIndustryApplications } = useDatabase();
  const [internships, setInternships] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedInternship, setSelectedInternship] = useState<any>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [showApplicantModal, setShowApplicantModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allInternships, allApplications] = await Promise.all([
          getAllInternships(),
          getIndustryApplications()
        ]);
        setInternships(allInternships);
        setApplications(allApplications);
      } catch (err) {
        console.error('Failed to fetch industry data:', err);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const sidebarItems = [
    { icon: Home, label: 'Dashboard' },
    { icon: Briefcase, label: 'Manage Internship' },
    { icon: FileText, label: 'Applications' },
    { icon: BarChart2, label: 'Analytics' },
    { icon: MessageSquare, label: 'Messages' },
    { icon: User, label: 'Profile' },
    { icon: LogOut, label: 'Log Out', action: handleLogout },
  ];

  // --- SUB-VIEW RENDERERS ---

  const renderDashboard = () => (
    <div className="animate-fadeIn">
       {/* Header Cards Grid */}
       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
          {[
            { title: 'Create Industry Profile', desc: 'Register your company and create your industry profile.', btn: 'Set Up Profile', action: () => setActiveItem('Set Up Profile'), bg: '#eff6ff', accent: '#5e35b1', icon: 'https://cdn-icons-png.flaticon.com/512/3061/3061341.png' },
            { title: 'Post Internship Positions', desc: 'Post internship opportunities with job details and deadlines.', btn: 'Post New Internship', action: () => setActiveItem('Post Internship'), bg: '#fff7ed', accent: '#d97706', icon: 'https://cdn-icons-png.flaticon.com/512/2910/2910768.png' },
            { title: 'Manage Applications', desc: 'Review and shortlist received applications.', btn: 'View Applications', action: () => setActiveItem('Applications'), bg: '#f0fdf4', accent: '#15803d', icon: 'https://cdn-icons-png.flaticon.com/512/1904/1904425.png' },
            { title: 'Schedule interviews', desc: 'Contact and schedule interview with candidates.', btn: 'Schedule Interview', action: () => setActiveItem('Schedule Interview'), bg: '#eff6ff', accent: '#457b9d', icon: 'https://cdn-icons-png.flaticon.com/512/3652/3652191.png' }
          ].map((card, i) => (
            <div key={i} style={{ background: card.bg, padding: '2rem', borderRadius: '24px', border: '1px solid #e2e8f0', display: 'flex', gap: '2rem', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
               <div style={{ width: '100px', height: '100px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', flexShrink: 0 }}>
                  <img src={card.icon} alt={card.title} style={{ width: '70px', height: '70px', objectFit: 'contain' }} />
               </div>
               <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e3a8a', fontWeight: 800, fontSize: '1.25rem' }}>{card.title}</h3>
                  <p style={{ margin: '0 0 1.5rem 0', color: '#1e293b', fontWeight: 600, fontSize: '0.9rem', lineHeight: '1.4' }}>{card.desc}</p>
                  <button 
                    onClick={card.action}
                    style={{ background: card.accent, color: 'white', border: 'none', padding: '0.6rem 2.5rem', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', transition: 'transform 0.2s' }}
                  >
                    {card.btn}
                  </button>
               </div>
            </div>
          ))}
       </div>

       {/* Application Overview Section */}
       <div style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800, color: '#1e3a8a', fontSize: '1.4rem' }}>Application Overview</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
             {[
               { count: 24, label: 'New Applications', bg: '#7e22ce', labelBg: '#f3e8ff' },
               { count: 8, label: 'Shortlisted', bg: '#22c55e', labelBg: '#dcfce7' },
               { count: 5, label: 'InterviewScheduled', bg: '#f59e0b', labelBg: '#ffedd5' },
               { count: 2, label: 'Hired', bg: '#be185d', labelBg: '#fce7f3' }
             ].map((stat, i) => (
               <div key={i} style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '45px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                  <div style={{ width: '45px', background: stat.bg, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>{stat.count}</div>
                  <div style={{ flex: 1, background: stat.labelBg, display: 'flex', alignItems: 'center', paddingLeft: '1.25rem', fontWeight: 800, fontSize: '0.95rem', color: '#1e293b' }}>{stat.label}</div>
               </div>
             ))}
          </div>
       </div>

       {/* Recent Applications Table */}
       <div>
          <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800, color: '#1e3a8a', fontSize: '1.4rem' }}>Recent Applications</h3>
          <div style={{ background: '#e2e8f0', borderRadius: '16px', overflow: 'hidden', border: '1px solid #cbd5e1', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                   <tr style={{ background: '#fff1f2', borderBottom: '2px solid #cbd5e1' }}>
                      <th style={{ padding: '1.25rem 1.5rem', color: '#1e293b', fontWeight: 800, fontSize: '1.1rem' }}>Applicant Name</th>
                      <th style={{ padding: '1.25rem 1.5rem', color: '#1e293b', fontWeight: 800, fontSize: '1.1rem' }}>Position Applied For</th>
                      <th style={{ padding: '1.25rem 1.5rem', textAlign: 'center', color: '#1e293b', fontWeight: 800, fontSize: '1.1rem' }}>Status</th>
                      <th style={{ padding: '1.25rem 1.5rem', textAlign: 'center', color: '#1e293b', fontWeight: 800, fontSize: '1.1rem' }}>Actions</th>
                   </tr>
                </thead>
                <tbody>
                   {[
                     { name: 'Sarah Johnson', role: 'Marketing Intern', status: 'Under Review', color: '#64748b', btn: 'Review', btnBg: '#86efac', btnColor: '#166534' },
                     { name: 'Roselin', role: 'Finance Intern', status: 'Shortlisted', color: '#2563eb', btn: 'View', btnBg: '#93c5fd', btnColor: '#1e3a8a' },
                     { name: 'Akshitha', role: 'Data Analytics Intern', status: 'Interview Scheduled', color: '#334155', btn: 'Scheduled', btnBg: '#bfdbfe', btnColor: '#1d4ed8' }
                   ].map((row, i) => (
                     <tr key={i} style={{ background: i % 2 === 0 ? 'white' : '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: '#334155' }}>{row.name}</td>
                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: '#334155' }}>{row.role}</td>
                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                           <span style={{ fontWeight: 800, color: row.color }}>{row.status}</span>
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                           <button style={{ background: row.btnBg, color: row.btnColor, border: 'none', padding: '0.5rem 2rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>{row.btn}</button>
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );

  const renderSetUpProfile = () => (
    <div className="animate-fadeIn" style={{ background: '#f5f5f5', padding: '2rem', borderRadius: '20px', minHeight: '600px' }}>
       <div style={{ background: 'white', borderRadius: '20px', padding: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <h2 style={{ margin: '0 0 0.5rem 0', color: '#4361ee', fontWeight: 800 }}>Set Up Company Profile</h2>
          <p style={{ margin: '0 0 2rem 0', color: '#475569', fontWeight: 600 }}>Create your company profile to start posting internships and managing applications.</p>
          
          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
             {[
               { n: 1, label: 'Company details' },
               { n: 2, label: 'Add Contact Info' },
               { n: 3, label: 'Company Overview' }
             ].map((s, i) => (
               <React.Fragment key={s.n}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                     <div style={{ 
                        width: '35px', height: '35px', borderRadius: '50%', 
                        background: setUpStep >= s.n ? (setUpStep === s.n ? '#4361ee' : '#22c55e') : '#cbd5e1', 
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 
                     }}>{s.n}</div>
                     <span style={{ fontWeight: 700, fontSize: '0.95rem', color: setUpStep >= s.n ? '#1e293b' : '#94a3b8' }}>{s.label}</span>
                  </div>
                  {i < 2 && <div style={{ width: '60px', height: '2px', background: setUpStep > s.n ? '#22c55e' : '#cbd5e1' }}></div>}
               </React.Fragment>
             ))}
          </div>

          <h3 style={{ margin: '0 0 2rem 0', fontWeight: 800, fontSize: '1.2rem' }}>
             {setUpStep === 1 && "Complete the form below to setup your company profile."}
             {setUpStep === 2 && "Enter your companies contact details."}
             {setUpStep === 3 && "Provide an overview of your Company."}
          </h3>

          {setUpStep === 1 && (
            <div className="animate-fadeIn">
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Company Name</label>
                     <input type="text" placeholder="Tech Innovations" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Industry</label>
                     <input type="text" placeholder="Full stack Development" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Company Logo <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#94a3b8', marginLeft: '1rem' }}>Max image size 2MB</span></label>
                     <div style={{ position: 'relative' }}>
                        <input type="text" placeholder="Upload logo" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                        <Globe size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                     </div>
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Office ,Location</label>
                     <input type="text" placeholder="Chennai ,Tamil Nadu , India" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ marginBottom: '2.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Company Description</label>
                  <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontWeight: 600, fontSize: '0.9rem' }}>Enter a brief Description of your company here :</p>
                  <textarea placeholder="Tech Innovations Ltd. is a leading Full stack development company specializing in innovative tech solutions." style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', border: 'none', background: '#e2e8f0', minHeight: '120px', fontWeight: 600 }}></textarea>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#1e293b' }}><Globe size={20} /> www.techinnovations.com</div>
                  <button onClick={() => setSetUpStep(2)} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 2.5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}

          {setUpStep === 2 && (
            <div className="animate-fadeIn">
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Contact Person</label>
                     <input type="text" placeholder="Andrew" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Position</label>
                     <input type="text" placeholder="HR Manager" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Contact Email</label>
                     <input type="text" placeholder="andrew@techinnovations.com" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Contact Phone</label>
                     <input type="text" placeholder="9876526319" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ marginBottom: '3rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Contact Address</label>
                  <textarea placeholder="12,Tech Park OMR Road, Chennai, India" style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', border: 'none', background: '#e2e8f0', minHeight: '100px', fontWeight: 600 }}></textarea>
               </div>
               <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                  <button onClick={() => setSetUpStep(1)} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setSetUpStep(3)} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}

          {setUpStep === 3 && (
            <div className="animate-fadeIn">
               <div style={{ marginBottom: '2.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Company Overview</label>
                  <textarea placeholder="Techinnovations , is a leading full stack development company based in India. Our mission is to drive technological advancement and provide impactful digital solutions to our clients world wide." style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', border: 'none', background: '#e2e8f0', minHeight: '150px', fontWeight: 600 }}></textarea>
               </div>
               <div style={{ marginBottom: '3rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '1.5rem', color: '#475569' }}>Key Highlights</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                     <input type="text" placeholder="Over 10 Years of industry experience." style={{ width: '100%', padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600, maxWidth: '600px' }} />
                     <input type="text" placeholder="Clients include fotune 500 companies." style={{ width: '100%', padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600, maxWidth: '600px' }} />
                     <input type="text" placeholder="Focused on AI,MERN and Cloud Solutions." style={{ width: '100%', padding: '0.8rem 1.5rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600, maxWidth: '600px' }} />
                  </div>
               </div>
               <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '2rem', alignItems: 'center' }}>
                  <button onClick={() => setSetUpStep(2)} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setActiveItem('Dashboard')} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}
       </div>
    </div>
  );

  const renderPostInternship = () => (
    <div className="animate-fadeIn" style={{ background: '#f5f5f5', padding: '2rem', borderRadius: '20px', minHeight: '600px' }}>
       <div style={{ background: 'white', borderRadius: '20px', padding: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <h2 style={{ margin: '0 0 0.5rem 0', color: '#4361ee', fontWeight: 800 }}>Post New Internship</h2>
          <p style={{ margin: '0 0 2rem 0', color: '#475569', fontWeight: 600 }}>Fill in the details to post a new internship opportunity.</p>
          
          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
             {[
               { n: 1, label: 'Internships details' },
               { n: 2, label: 'Requirements' },
               { n: 3, label: 'Application Settings' },
               { n: 4, label: 'Review & Post' }
             ].map((s, i) => (
               <React.Fragment key={s.n}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                     <div style={{ 
                        width: '35px', height: '35px', borderRadius: '50%', 
                        background: postStep >= s.n ? (postStep === s.n ? '#4361ee' : '#22c55e') : '#cbd5e1', 
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 
                     }}>{s.n}</div>
                     <span style={{ fontWeight: 700, fontSize: '0.9rem', color: postStep >= s.n ? '#1e293b' : '#94a3b8' }}>{s.label}</span>
                  </div>
                  {i < 3 && <div style={{ width: '40px', height: '2px', background: postStep > s.n ? '#22c55e' : '#cbd5e1' }}></div>}
               </React.Fragment>
             ))}
          </div>

          <h3 style={{ margin: '0 0 2rem 0', fontWeight: 800, fontSize: '1.2rem' }}>
             {postStep === 1 && "Enter your Internship Details."}
             {postStep === 2 && "Specify the skills and qualifications for this internship opportunity."}
             {postStep === 3 && "Configure the Application Settings for this internship opportunity."}
             {postStep === 4 && "Review the internship detail below and post your new internship opportunity"}
          </h3>

          {postStep === 1 && (
            <div className="animate-fadeIn">
               <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Internship Title</label>
                  <input type="text" placeholder="Full stack Intern" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.5rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Internship Type</label>
                     <select style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600, appearance: 'none' }}>
                        <option>In-Office</option>
                        <option>Remote</option>
                     </select>
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Department</label>
                     <input type="text" placeholder="Webdevelopment" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.5rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Location</label>
                     <input type="text" placeholder="Chennai , Tamil Nadu , India" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Duration</label>
                     <input type="text" placeholder="3 Months" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.5rem' }}>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Stipend</label>
                     <input type="text" placeholder="4000" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Application Deadline</label>
                     <div style={{ position: 'relative' }}>
                        <input type="text" placeholder="11/01/2026" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                        <Calendar size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                     </div>
                  </div>
               </div>
               <div style={{ marginBottom: '2.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Description</label>
                  <textarea placeholder="Full Stack Development is the development of both front-end and back-end technologies to build complete, responsive, and functional web applications." style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', border: 'none', background: '#e2e8f0', minHeight: '80px', fontWeight: 600 }}></textarea>
               </div>
               <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                  <button onClick={() => setActiveItem('Dashboard')} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setPostStep(2)} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}

          {postStep === 2 && (
            <div className="animate-fadeIn">
               <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>Skills Required</label>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', background: '#e2e8f0', padding: '1.5rem', borderRadius: '12px' }}>
                     {['React', 'Angular', 'Vue.js', 'MongoDB', 'SQL'].map(skill => (
                       <div key={skill} style={{ padding: '0.5rem 1.5rem', background: 'transparent', fontWeight: 700, color: '#1e293b' }}>{skill}</div>
                     ))}
                  </div>
               </div>
               <div style={{ marginBottom: '3rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '1.5rem', color: '#475569' }}>Qualifications</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                     {[
                       "A Full Stack Developer should have a degree in Computer Science, Information Technology, BCA, MCA, or any related field.",
                       "They must possess strong knowledge in both front-end and back-end development technologies along with database management.",
                       "Additional certifications, practical projects, and internship experience can improve their career opportunities."
                     ].map((q, i) => (
                       <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                          <div style={{ width: '22px', height: '22px', border: '2px solid #4361ee', borderRadius: '4px', background: '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                             <ChevronRight size={16} color="white" style={{ transform: 'rotate(90deg)' }} />
                          </div>
                          <p style={{ margin: 0, fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{q}</p>
                       </div>
                     ))}
                  </div>
               </div>
               <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                  <button onClick={() => setPostStep(1)} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setPostStep(3)} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}

          {postStep === 3 && (
            <div className="animate-fadeIn">
               <label style={{ display: 'block', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>Application Method</label>
               <div style={{ background: '#e2e8f0', padding: '2rem', borderRadius: '16px', display: 'flex', gap: '2rem', marginBottom: '3rem', position: 'relative' }}>
                  <div style={{ flex: 1 }}>
                     <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '2px' }}>
                           <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#1e293b' }}></div>
                        </div>
                        <div style={{ flex: 1 }}>
                           <p style={{ margin: '0 0 1rem 0', fontWeight: 700, fontSize: '0.95rem' }}>Accept applications through InternshipHub.</p>
                           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                 <label style={{ width: '150px', fontWeight: 600 }}>Preferred CV format <span style={{ color: '#3b82f6' }}>*</span></label>
                                 <input type="text" placeholder="PDF" style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', background: 'white', fontWeight: 600 }} />
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                 <label style={{ width: '150px', fontWeight: 600 }}>Number of Openings <span style={{ color: '#3b82f6' }}>*</span></label>
                                 <input type="text" placeholder="2" style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', background: 'white', fontWeight: 600 }} />
                              </div>
                           </div>
                        </div>
                     </div>
                     <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid #64748b', marginTop: '2px' }}></div>
                        <div style={{ flex: 1 }}>
                           <p style={{ margin: '0 0 1rem 0', fontWeight: 700, fontSize: '0.95rem', color: '#64748b' }}>Redirect to Company's Website</p>
                           <input type="text" placeholder="https://www.techinnovations.com/" style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', background: 'white', fontWeight: 600 }} />
                        </div>
                     </div>
                  </div>
                  <div style={{ width: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <img src="https://img.icons8.com/clouds/150/laptop.png" alt="Laptop" style={{ width: '100%' }} />
                  </div>
               </div>
               <div style={{ marginBottom: '3rem' }}>
                  <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Additional Questions ?</label>
                  <p style={{ margin: 0, paddingLeft: '2rem', fontWeight: 600, fontStyle: 'italic', color: '#1e293b' }}>"What makes you Good Fit for this job"</p>
               </div>
               <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                  <button onClick={() => setPostStep(2)} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setPostStep(4)} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Save & Continue</button>
               </div>
            </div>
          )}

          {postStep === 4 && (
            <div className="animate-fadeIn">
               <div style={{ background: '#e2e8f0', padding: '2rem', borderRadius: '16px', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Internship Title</label><input disabled placeholder="Full Stack" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Department</label><input disabled placeholder="webdevelopment" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Stipend</label><input disabled placeholder="7000" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Internship Type</label><input disabled placeholder="In-Office" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Location</label><input disabled placeholder="Chennai , Tamil Nadu" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                     <div><label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', fontSize: '0.9rem' }}>Application Deadline</label><input disabled placeholder="11/01/2026" style={{ width: '100%', padding: '0.6rem 1rem', background: 'white', border: 'none', borderRadius: '8px', fontWeight: 700 }} /></div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                     <label style={{ fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>Skills Required</label>
                     <div style={{ display: 'flex', gap: '0.75rem', background: 'white', padding: '0.5rem 1rem', borderRadius: '8px', flex: 1, fontWeight: 700 }}>
                        <span>React</span><span>Angular</span><span>Git</span>
                     </div>
                  </div>
                  <div>
                     <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '1rem', fontSize: '0.9rem' }}>Description</label>
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                           <div style={{ width: '20px', height: '20px', background: '#4361ee', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}><ChevronRight size={14} color="white" style={{ transform: 'rotate(90deg)' }} /></div>
                           <p style={{ margin: 0, fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>A Full Stack Developer should have a degree in Computer Science, Information Technology, BCA, MCA, or a related technical field.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                           <div style={{ width: '20px', height: '20px', background: '#4361ee', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}><ChevronRight size={14} color="white" style={{ transform: 'rotate(90deg)' }} /></div>
                           <p style={{ margin: 0, fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>A Full Stack Developer needs basic knowledge of front-end development, back-end programming, database management, and web technologies.</p>
                        </div>
                     </div>
                  </div>
               </div>
               <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                  <button onClick={() => setPostStep(3)} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button onClick={() => setActiveItem('Dashboard')} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 4rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Post Internship</button>
               </div>
            </div>
          )}
       </div>
    </div>
  );

  const renderApplications = () => {
    return (
      <div className="animate-fadeIn" style={{ padding: '2rem' }}>
        <div style={{ background: '#d1d5db', padding: '1.5rem 2.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', border: '1px solid #cbd5e1' }}>
           <div style={{ position: 'relative', width: '400px' }}>
              <input type="text" placeholder="Search Candidate" style={{ width: '100%', padding: '0.75rem 1.5rem', paddingRight: '3rem', borderRadius: '10px', border: 'none', background: 'white', fontWeight: 600, color: '#475569' }} />
              <Search size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 800, color: '#1e293b', cursor: 'pointer', fontSize: '1.1rem' }}>
              All Status <ChevronDown size={24} />
           </div>
        </div>

         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2.5rem', padding: '0 2rem' }}>
            {(applications.length > 0 ? applications : [
              { studentEmail: 'arun@gmail.com', internshipTitle: 'Frontend Developer', status: 'Shortlisted' },
              { studentEmail: 'priya@gmail.com', internshipTitle: 'Backend Developer Intern', status: 'Pending' },
              { studentEmail: 'aarav@gmail.com', internshipTitle: 'Full Stack Developer', status: 'Rejected' }
            ]).map((app, i) => {
              const statusColors: any = {
                'Shortlisted': { border: '#22c55e', text: '#15803d', bg: 'white' },
                'Pending': { border: '#3b82f6', text: '#1d4ed8', bg: 'white' },
                'Rejected': { border: '#ef4444', text: '#b91c1c', bg: 'white' }
              };
              const colors = statusColors[app.status] || statusColors['Pending'];
              const initials = app.studentEmail.split('@')[0];
              const name = initials.charAt(0).toUpperCase() + initials.slice(1);
              
              const skills = name.includes('Arun') ? ['HTML', 'Css', 'Javascript', 'Figma'] : 
                             (name.includes('Priya') ? ['Python', 'Django', 'SQL'] : ['MERN', 'MEAN']);

              return (
                <div 
                  key={i} 
                  onClick={() => { setSelectedApplicant(app); setShowApplicantModal(true); }}
                  style={{ 
                    background: 'white', 
                    border: '1px solid #000', 
                    borderRadius: '16px', 
                    padding: '2rem', 
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                >
                   <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem', alignItems: 'center' }}>
                      <div style={{ width: '85px', height: '85px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '1px solid #e2e8f0' }}>
                         <img src={`https://i.pravatar.cc/150?u=${app.studentEmail}`} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div>
                         <h3 style={{ margin: '0 0 0.3rem 0', fontSize: '1.4rem', fontWeight: 800, color: '#1e293b' }}>{name} {name === 'Arun' ? 'Kumar' : name === 'Priya' ? 'Sharma' : ''}</h3>
                         <p style={{ margin: 0, color: '#475569', fontWeight: 600, fontSize: '1rem' }}>B.TechIT | Final year</p>
                      </div>
                   </div>
                   <p style={{ margin: '0 0 1.25rem 0', fontWeight: 600, color: '#1e293b', fontSize: '1.1rem' }}>Applied for: {app.internshipTitle}</p>
                   <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
                      {skills.map(tag => (
                        <span key={tag} style={{ border: '1px solid #cbd5e1', padding: '0.3rem 1rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>{tag}</span>
                      ))}
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{ 
                         border: `1px solid ${colors.border}`, 
                         color: colors.text, 
                         background: 'transparent',
                         padding: '0.4rem 2.5rem', 
                         borderRadius: '8px', 
                         fontWeight: 800, 
                         fontSize: '1rem' 
                      }}>
                         {app.status}
                      </div>
                   </div>
                </div>
              );
            })}
         </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="animate-fadeIn" style={{ padding: '2rem', background: 'white', minHeight: '100%', overflowY: 'auto' }}>
       {/* Top Header */}
       <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginBottom: '3rem', position: 'relative' }}>
          <ArrowLeft size={24} style={{ cursor: 'pointer' }} />
          <div style={{ width: '180px', height: '120px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
             <img src="https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=300&h=300&fit=crop" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ flex: 1 }}>
             <h1 style={{ margin: '0 0 0.4rem 0', fontSize: '2.2rem', fontWeight: 800, color: '#1e293b' }}>Techinnovations Ltd</h1>
             <p style={{ margin: '0 0 1rem 0', color: '#475569', fontSize: '1.1rem', fontWeight: 700 }}>Software Development Company</p>
             <div style={{ display: 'inline-block', background: '#bbf7d0', color: '#166534', padding: '0.4rem 1.5rem', borderRadius: '8px', fontWeight: 800, fontSize: '0.95rem' }}>
                Profile Active
             </div>
          </div>
          <button style={{ background: '#fecaca', color: '#b91c1c', width: '45px', height: '45px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}>
             <Edit2 size={20} />
          </button>
          <ArrowRight size={24} style={{ position: 'absolute', right: 0, top: '10px', cursor: 'pointer' }} />
       </div>

       {/* Company Details Section */}
       <div style={{ marginBottom: '3rem' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '2rem' }}>
             <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Company Details</h3>
             <div style={{ position: 'absolute', left: 0, bottom: '-8px', width: '60px', height: '4px', background: '#d4af37' }}></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
             {[
               { label: 'Founded Year', val: '2015' },
               { label: 'Company Size', val: '50-100 Employees' },
               { label: 'Headquarters', val: 'Chennai, India' },
               { label: 'Website', val: 'www.techinnovations.com' }
             ].map((item, i) => (
               <div key={i} style={{ border: '1px solid #cbd5e1', padding: '1.25rem 1.5rem', borderRadius: '12px', minHeight: '90px' }}>
                  <p style={{ margin: '0 0 0.75rem 0', color: '#94a3b8', fontWeight: 700, fontSize: '0.9rem' }}>{item.label}</p>
                  <p style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '1.1rem' }}>{item.val}</p>
               </div>
             ))}
          </div>
       </div>

       {/* Contact Information Section */}
       <div style={{ marginBottom: '3rem' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '2rem' }}>
             <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Contact Information</h3>
             <div style={{ position: 'absolute', left: 0, bottom: '-8px', width: '60px', height: '4px', background: '#d4af37' }}></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
             {[
               { label: 'Contact Person', val: 'Andrew' },
               { label: 'Position', val: 'HR Manager' },
               { label: 'Email Address', val: 'andrew@techinnovations.com' },
               { label: 'Phone No', val: '984637821' }
             ].map((item, i) => (
               <div key={i} style={{ border: '1px solid #cbd5e1', padding: '1.25rem 1.5rem', borderRadius: '12px' }}>
                  <p style={{ margin: '0 0 0.75rem 0', color: '#94a3b8', fontWeight: 700, fontSize: '0.9rem' }}>{item.label}</p>
                  <p style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '1.1rem' }}>{item.val}</p>
               </div>
             ))}
          </div>
          <div style={{ border: '1px solid #cbd5e1', padding: '1.25rem 1.5rem', borderRadius: '12px' }}>
             <p style={{ margin: '0 0 0.75rem 0', color: '#94a3b8', fontWeight: 700, fontSize: '0.9rem' }}>Office Address</p>
             <p style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '1.1rem' }}>12, Tech Park OMR Road, Chennai, India</p>
          </div>
       </div>

       {/* Company Overview Section */}
       <div style={{ marginBottom: '2rem' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '2rem' }}>
             <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Company Overview</h3>
             <div style={{ position: 'absolute', left: 0, bottom: '-8px', width: '60px', height: '4px', background: '#d4af37' }}></div>
          </div>
          <div style={{ border: '1px solid #cbd5e1', padding: '2.5rem', borderRadius: '16px', marginBottom: '2rem', lineHeight: '1.8', color: '#1e293b', fontWeight: 600, fontSize: '1.05rem', textAlign: 'center' }}>
             Techinnovations Ltd is a leading software development company based in India. 
             Our mission is to drive technological advancement and provide impactful digital solutions to clients worldwide. 
             We specialize in building scalable, secure, and innovative technology platforms for modern enterprises.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             {[
               "Over 10 years Industry Experience",
               "Clients include Fortune 500 Companies",
               "AI, Block Chain and Cloud focused"
             ].map((hl, i) => (
               <div key={i} style={{ background: '#fef3c7', padding: '0.8rem 2rem', borderRadius: '30px', position: 'relative', overflow: 'hidden', fontWeight: 800, color: '#1e293b', fontSize: '1rem' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '10px', background: '#d4af37' }}></div>
                  {hl}
               </div>
             ))}
          </div>
       </div>
    </div>
  );

  const renderNotifications = () => {
    const notifications = [
      { id: 1, type: 'New Application', name: 'Arjun Kumar', content: 'applied for Frontend Developer Intern', time: '5 min ago', date: '02-01-2026', badgeBg: '#4ade80', badgeColor: '#166534', actions: ['View', 'Chat'], avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
      { id: 2, type: 'New Message', name: 'Priya Sharma', content: 'Hello Sir, I have submitted my application. Looking forward to your response', time: '15 min ago', date: '02-01-2026', badgeBg: '#60a5fa', badgeColor: '#1e3a8a', actions: [], avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
      { id: 3, type: 'New Application', name: 'Sneha patel', content: 'applied for Data Analyst Intern', time: '40 min ago', date: '02-01-2026', badgeBg: '#4ade80', badgeColor: '#166534', actions: ['View', 'Chat'], avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop' },
      { id: 4, type: 'Interview Updated', name: 'Rahul Varma', content: 'accepted the interview invitation', time: '1 hour ago', date: '02-01-2026', badgeBg: '#fbbf24', badgeColor: '#92400e', actions: ['Details'], avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' }
    ];

    return (
      <div className="animate-fadeIn" style={{ padding: '2rem' }}>
        <h2 style={{ margin: '0 0 2rem 0', fontSize: '2.2rem', fontWeight: 800 }}>Notifications</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
           {notifications.map((note) => (
             <div key={note.id} style={{ background: '#d1d5db', padding: '1.5rem 2rem', borderRadius: '16px', display: 'flex', gap: '1.5rem', position: 'relative', border: '1px solid #cbd5e1' }}>
                <img src={note.avatar} alt={note.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white' }} />
                
                <div style={{ flex: 1 }}>
                   <div style={{ display: 'inline-block', background: note.badgeBg, color: note.badgeColor, padding: '0.3rem 1.2rem', borderRadius: '8px', fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                      {note.type}
                   </div>
                   
                   <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1e293b' }}>{note.name} </span>
                      <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#334155' }}>{note.content}</span>
                   </div>
                   
                   <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.9rem' }}>{note.time}</div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', position: 'absolute', right: '2rem', top: '2rem' }}>
                   {note.actions.map((act) => (
                      <button key={act} style={{ 
                        background: 'transparent', 
                        border: `2px solid ${act === 'Chat' ? '#22c55e' : '#3b82f6'}`, 
                        color: act === 'Chat' ? '#166534' : '#1d4ed8', 
                        padding: '0.4rem 1.5rem', 
                        borderRadius: '10px', 
                        fontWeight: 800, 
                        fontSize: '0.9rem',
                        cursor: 'pointer'
                      }}>{act}</button>
                   ))}
                </div>

                <div style={{ position: 'absolute', right: '2rem', bottom: '1.5rem', color: '#475569', fontWeight: 700, fontSize: '0.85rem' }}>
                   {note.date}
                </div>
             </div>
           ))}
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    const stats = [
      { count: 48, label: 'Total Applications', bg: '#93c5fd', border: '#3b82f6' },
      { count: 12, label: 'Shortlisted', bg: '#86efac', border: '#22c55e' },
      { count: '05', label: 'Interview Scheduled', bg: '#fef08a', border: '#eab308' },
      { count: '08', label: 'Rejected', bg: '#fca5a5', border: '#ef4444' }
    ];

    const activities = [
      "5 New applications received today",
      "2 Candidates Shortlisted",
      "Interview Scheduled",
      "Internship Completed"
    ];

    const handleExportPDF = async () => {
      if (!reportRef.current) return;
      
      // Hide the export button during capture
      const exportBtn = reportRef.current.querySelector('.export-btn-container') as HTMLElement;
      if (exportBtn) exportBtn.style.opacity = '0';

      const canvas = await html2canvas(reportRef.current, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      if (exportBtn) exportBtn.style.opacity = '1';

      const imgData = canvas.toDataURL('image/png');
      
      // Use landscape orientation for dashboards
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate dimensions to fit the page while maintaining aspect ratio
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pdfWidth - 20; // 10mm margins
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
      
      // Add a header
      pdf.setFontSize(20);
      pdf.setTextColor(30, 58, 138); // #1e3a8a
      pdf.text('Industry Analytics Report', 10, 15);
      
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139); // #64748b
      pdf.text(`Generated on: ${new Date().toLocaleDateString()} | InternshipHub`, 10, 22);
      
      // Add a line
      pdf.setDrawColor(226, 232, 240);
      pdf.line(10, 25, pdfWidth - 10, 25);

      pdf.addImage(imgData, 'PNG', 10, 30, imgWidth, Math.min(imgHeight, pdfHeight - 40));
      
      pdf.save('Industry_Analytics_Report.pdf');
    };

    return (
      <div className="animate-fadeIn" style={{ padding: '2rem' }} ref={reportRef}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
           {stats.map((stat, i) => (
             <div key={i} style={{ background: stat.bg, padding: '1.5rem', borderRadius: '12px', border: `1px solid ${stat.border}`, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: 800 }}>{stat.count}</h2>
                <p style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>{stat.label}</p>
             </div>
           ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
           <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800, color: '#475569' }}>Monthly Applications</h3>
              <div style={{ height: '200px', width: '100%', background: '#f8fafc', borderRadius: '12px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '1rem' }}>
                 {[40, 60, 45, 80, 55, 90].map((h, i) => (
                   <div key={i} style={{ width: '30px', height: `${h}%`, background: 'linear-gradient(to top, #fecaca, #f43f5e)', borderRadius: '6px 6px 0 0' }}></div>
                 ))}
              </div>
           </div>
           <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800, color: '#475569' }}>Internship Categories</h3>
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <div style={{ width: '150px', height: '150px', borderRadius: '50%', border: '25px solid #3b82f6', borderTopColor: '#ef4444', borderRightColor: '#eab308', borderBottomColor: '#22c55e' }}></div>
              </div>
           </div>
        </div>

        <div className="export-btn-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
           <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Recent Activity</h3>
           <button 
             onClick={handleExportPDF}
             style={{ background: '#a855f7', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
           >
              <Download size={18} /> Export Report
           </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
           {activities.map((act, i) => (
             <div key={i} style={{ background: '#e2e8f0', padding: '1rem 2rem', borderRadius: '30px', position: 'relative', overflow: 'hidden', fontWeight: 700, color: '#1e293b', fontSize: '1.1rem', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '8px', background: '#d4af37' }}></div>
                {act}
             </div>
           ))}
        </div>
      </div>
    );
  };

  const renderViewInternshipModal = () => {
    if (!selectedInternship) return null;

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
        <div className="animate-fadeIn" style={{ background: 'white', borderRadius: '24px', width: '800px', maxWidth: '90vw', padding: '2.5rem', position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
          <button 
            onClick={() => { setShowViewModal(false); setSelectedInternship(null); }}
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <Home size={20} />
          </button>
          
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
            <div style={{ width: '120px', height: '120px', background: '#f8fafc', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid #e2e8f0' }}>
              <Briefcase size={60} color="#4361ee" />
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: 800, color: '#1e3a8a' }}>{selectedInternship.title}</h2>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <span style={{ background: '#e0e7ff', color: '#4361ee', padding: '0.4rem 1rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem' }}>{selectedInternship.department || 'General'}</span>
                <span style={{ background: '#dcfce7', color: '#15803d', padding: '0.4rem 1rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem' }}>{selectedInternship.location}</span>
                <span style={{ background: '#fef3c7', color: '#92400e', padding: '0.4rem 1rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem' }}>{selectedInternship.duration}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 1rem 0', fontWeight: 800, color: '#64748b', fontSize: '0.9rem', textTransform: 'uppercase' }}>Internship Details</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, color: '#64748b' }}>Stipend:</span>
                  <span style={{ fontWeight: 800, color: '#1e293b' }}>₹{selectedInternship.stipend || '4000'}/month</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, color: '#64748b' }}>Deadline:</span>
                  <span style={{ fontWeight: 800, color: '#1e293b' }}>{selectedInternship.deadline || '11/01/2026'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, color: '#64748b' }}>Type:</span>
                  <span style={{ fontWeight: 800, color: '#1e293b' }}>{selectedInternship.type || 'In-Office'}</span>
                </div>
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 1rem 0', fontWeight: 800, color: '#64748b', fontSize: '0.9rem', textTransform: 'uppercase' }}>Required Skills</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {(selectedInternship.skills || ['React', 'Angular', 'MongoDB']).map((skill: string) => (
                  <span key={skill} style={{ background: 'white', border: '1px solid #cbd5e1', padding: '0.3rem 0.8rem', borderRadius: '6px', fontWeight: 700, fontSize: '0.85rem' }}>{skill}</span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '2.5rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', fontWeight: 800, color: '#64748b', fontSize: '0.9rem', textTransform: 'uppercase' }}>Job Description</h4>
            <p style={{ margin: 0, lineHeight: '1.6', color: '#334155', fontWeight: 600 }}>
              {selectedInternship.description || 'This internship opportunity allows students to work on real-world projects and gain hands-on experience in their field.'}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              onClick={() => { setShowViewModal(false); setSelectedInternship(null); }}
              style={{ padding: '0.8rem 3rem', background: '#4361ee', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(67, 97, 238, 0.3)' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderManageInternship = () => {
    const displayInternships = internships.length > 0 ? internships : [
      { title: 'Frontend Developer', location: 'Chennai', duration: '3 Months' },
      { title: 'UI/UX Designer', location: 'Bangalore', duration: '4 Months' },
      { title: 'Data Analytics', location: 'Hyderabad', duration: '6 Months' },
      { title: 'Software Developer', location: 'Bangalore', duration: '6 Months' },
      { title: 'Backend Developer', location: 'Chennai', duration: '4 Months' }
    ];

    return (
      <div className="animate-fadeIn" style={{ padding: '2.5rem' }}>
        <h2 style={{ margin: '0 0 1.5rem 0', fontSize: '2.2rem', fontWeight: 800, color: '#1e293b' }}>Manage Internship</h2>
        
        <div style={{ background: '#d1d5db', padding: '1.25rem 2.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', border: '1px solid #cbd5e1' }}>
           <div style={{ position: 'relative', width: '400px' }}>
              <input type="text" placeholder="Search Internship" style={{ width: '100%', padding: '0.6rem 1.5rem', paddingRight: '3rem', borderRadius: '10px', border: 'none', background: 'white', fontWeight: 600, color: '#475569' }} />
              <Search size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 800, color: '#1e293b', cursor: 'pointer', fontSize: '1.1rem' }}>
              All Status <ChevronDown size={24} />
           </div>
        </div>

        <div style={{ background: '#f1f5f9', borderRadius: '16px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr', background: '#fff1f2', padding: '1.5rem 2rem', borderBottom: '2px solid #cbd5e1' }}>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1e293b', textAlign: 'center' }}>Title</span>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1e293b', textAlign: 'center' }}>Location</span>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1e293b', textAlign: 'center' }}>Duration</span>
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#1e293b', textAlign: 'center' }}>Actions</span>
          </div>

          {/* Table Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
            {displayInternships.map((job, i) => (
              <div key={i} style={{ 
                display: 'grid', 
                gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr', 
                background: '#d1d5db', 
                padding: '1.25rem 2rem', 
                borderRadius: '12px', 
                alignItems: 'center',
                border: '1px solid #cbd5e1'
              }}>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1e293b' }}>{job.title}</span>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1e293b', textAlign: 'center' }}>{job.location}</span>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1e293b', textAlign: 'center' }}>{job.duration}</span>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
                  <button 
                    onClick={() => { setSelectedInternship(job); setShowViewModal(true); }}
                    style={{ border: '1px solid #22c55e', color: '#15803d', background: '#f0fdf4', padding: '0.3rem 0.8rem', borderRadius: '6px', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    View
                  </button>
                  <div style={{ color: '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <Edit2 size={20} />
                  </div>
                  <div style={{ color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <Trash2 size={20} />
                  </div>
                  <button 
                    onClick={() => setActiveItem('Applications')}
                    style={{ border: '1px solid #cbd5e1', background: '#f3f4f6', color: '#64748b', padding: '0.3rem 0.8rem', borderRadius: '6px', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    Applicant
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderApplicantProfileModal = () => {
    if (!selectedApplicant) return null;
    const initials = selectedApplicant.studentEmail.split('@')[0];
    const name = initials.charAt(0).toUpperCase() + initials.slice(1);

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}>
        <div className="animate-fadeIn" style={{ background: 'white', borderRadius: '28px', width: '900px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: '3rem', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
          <button 
            onClick={() => { setShowApplicantModal(false); setSelectedApplicant(null); }}
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: '#f8fafc', border: 'none', borderRadius: '50%', width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <Home size={22} color="#64748b" />
          </button>

          <div style={{ display: 'flex', gap: '3rem', marginBottom: '3rem', alignItems: 'center' }}>
            <div style={{ width: '150px', height: '150px', borderRadius: '30px', overflow: 'hidden', border: '4px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', flexShrink: 0 }}>
              <img src={`https://i.pravatar.cc/300?u=${selectedApplicant.studentEmail}`} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1 }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', fontWeight: 800, color: '#1e3a8a', letterSpacing: '-1px' }}>{name}</h2>
                    <p style={{ margin: 0, color: '#4361ee', fontSize: '1.25rem', fontWeight: 700 }}>Final Year | Computer Science & Engineering</p>
                  </div>
                  <div style={{ 
                    border: `2px solid ${selectedApplicant.status === 'Shortlisted' ? '#22c55e' : (selectedApplicant.status === 'Rejected' ? '#ef4444' : '#3b82f6')}`, 
                    color: selectedApplicant.status === 'Shortlisted' ? '#166534' : (selectedApplicant.status === 'Rejected' ? '#b91c1c' : '#1d4ed8'), 
                    padding: '0.5rem 1.5rem', borderRadius: '12px', fontWeight: 800, fontSize: '1rem' 
                  }}>
                    {selectedApplicant.status}
                  </div>
               </div>
               <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontWeight: 600 }}>
                    <Mail size={18} /> {selectedApplicant.studentEmail}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontWeight: 600 }}>
                    <Phone size={18} /> +91 98765 43210
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontWeight: 600 }}>
                    <Globe size={18} /> portfolio.github.io
                  </div>
               </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '3rem' }}>
            <div>
               <section style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FileText size={20} color="#4361ee" /> About Me
                  </h3>
                  <p style={{ color: '#475569', lineHeight: '1.8', fontWeight: 600, margin: 0 }}>
                    Passionate and dedicated final year student with a strong foundation in web development and software engineering. 
                    I have completed multiple projects using React, Node.js, and MongoDB. Seeking an internship to apply my skills 
                    and contribute to innovative projects while learning from industry experts.
                  </p>
               </section>

               <section style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Briefcase size={20} color="#4361ee" /> Experience & Projects
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ borderLeft: '3px solid #e2e8f0', paddingLeft: '1.5rem', position: 'relative' }}>
                       <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#4361ee', position: 'absolute', left: '-7.5px', top: '5px' }}></div>
                       <h4 style={{ margin: '0 0 0.25rem 0', fontWeight: 800, color: '#1e3a8a' }}>E-Commerce Platform</h4>
                       <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#64748b', fontWeight: 700 }}>Personal Project | June 2025</p>
                       <p style={{ margin: 0, fontSize: '0.95rem', color: '#475569', fontWeight: 600 }}>Built a full-stack e-commerce site with product filtering, cart functionality, and payment gateway integration.</p>
                    </div>
                    <div style={{ borderLeft: '3px solid #e2e8f0', paddingLeft: '1.5rem', position: 'relative' }}>
                       <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#cbd5e1', position: 'absolute', left: '-7.5px', top: '5px' }}></div>
                       <h4 style={{ margin: '0 0 0.25rem 0', fontWeight: 800, color: '#1e3a8a' }}>Hospital Management System</h4>
                       <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#64748b', fontWeight: 700 }}>Academic Project | Dec 2024</p>
                       <p style={{ margin: 0, fontSize: '0.95rem', color: '#475569', fontWeight: 600 }}>Developed a database-driven system to manage patient records, appointments, and billing.</p>
                    </div>
                  </div>
               </section>
            </div>

            <div>
               <section style={{ marginBottom: '2.5rem', background: '#f8fafc', padding: '1.5rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '1.25rem' }}>Skills & Expertise</h3>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {['React.js', 'Node.js', 'Express', 'MongoDB', 'Python', 'Git', 'AWS', 'Docker'].map(skill => (
                      <span key={skill} style={{ background: 'white', border: '1px solid #cbd5e1', padding: '0.4rem 1.2rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>{skill}</span>
                    ))}
                  </div>
               </section>

               <section style={{ background: '#e0e7ff', padding: '1.5rem', borderRadius: '20px', border: '1px solid #c7d2fe' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e3a8a', marginBottom: '1rem' }}>Application for</h3>
                  <p style={{ margin: '0 0 0.5rem 0', fontWeight: 800, color: '#1e3a8a', fontSize: '1.2rem' }}>{selectedApplicant.internshipTitle}</p>
                  <p style={{ margin: 0, color: '#4361ee', fontWeight: 700 }}>Submitted on: 12th Jan 2026</p>
               </section>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '4rem', borderTop: '1px solid #f1f5f9', paddingTop: '2.5rem' }}>
             <button style={{ background: '#fecaca', color: '#b91c1c', border: 'none', padding: '1rem 3rem', borderRadius: '14px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s' }}>Reject Candidate</button>
             <button style={{ background: '#bbf7d0', color: '#15803d', border: 'none', padding: '1rem 3rem', borderRadius: '14px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s' }}>Shortlist Candidate</button>
             <button 
               onClick={() => { setShowApplicantModal(false); setActiveItem('Schedule Interview'); }}
               style={{ background: '#4361ee', color: 'white', border: 'none', padding: '1rem 3rem', borderRadius: '14px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 10px 15px -3px rgba(67, 97, 238, 0.3)' }}
             >
                Schedule Interview
             </button>
          </div>
        </div>
      </div>
    );
  };

  const renderScheduleInterview = () => (
    <div className="animate-fadeIn" style={{ background: '#f5f5f5', padding: '2rem', borderRadius: '20px', minHeight: '600px' }}>
       <div style={{ background: '#e2e8f0', padding: '1rem 2rem', borderRadius: '12px 12px 0 0', color: '#4361ee', fontWeight: 800, fontSize: '1.25rem' }}>
          Schedule Interview
       </div>
       <div style={{ background: 'white', borderRadius: '0 0 20px 20px', padding: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '3rem' }}>
             <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                   <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                      <img src="https://i.pravatar.cc/150?u=Justin" alt="Justin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                   </div>
                   <div>
                      <h2 style={{ margin: '0 0 0.4rem 0', fontSize: '1.8rem', fontWeight: 800, color: '#4361ee' }}>Justin Naive</h2>
                      <p style={{ margin: '0 0 1rem 0', color: '#1e293b', fontWeight: 700, fontSize: '1.1rem' }}>Frontend Developer Intern</p>
                      <div style={{ display: 'inline-block', background: '#fee2e2', color: '#1e293b', padding: '0.4rem 1.2rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem' }}>
                         BE., Computer Engineering
                      </div>
                   </div>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                   <div>
                      <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Interview Date*</label>
                      <div style={{ position: 'relative' }}>
                         <input type="text" placeholder="07/01/2026" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                         <Calendar size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#1e293b' }} />
                      </div>
                   </div>
                   <div>
                      <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Interview Time*</label>
                      <input type="text" placeholder="10:30 AM" style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600 }} />
                   </div>
                   <div>
                      <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Interview Mode*</label>
                      <select style={{ width: '100%', padding: '0.8rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e2e8f0', fontWeight: 600, appearance: 'none' }}>
                         <option>Zoom</option>
                         <option>In-Person</option>
                      </select>
                   </div>
                </div>
             </div>
             
             <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="https://img.icons8.com/clouds/250/calendar.png" alt="Calendar" style={{ maxWidth: '280px' }} />
             </div>
          </div>

          <div>
             <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem', color: '#475569' }}>Additional Notes</label>
             <textarea placeholder="Eg: topics to discuss, meeting agenda, Special instructions." style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', border: 'none', background: '#e2e8f0', minHeight: '100px', fontWeight: 600 }}></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginTop: '1rem' }}>
             <button onClick={() => setActiveItem('Dashboard')} style={{ background: '#f05a41', color: 'white', border: 'none', padding: '0.8rem 6rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
             <button onClick={() => setActiveItem('Dashboard')} style={{ background: '#4361ee', color: 'white', border: 'none', padding: '0.8rem 5rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>Scheduled Interview</button>
          </div>
       </div>
    </div>
  );

  const renderMessages = () => (
    <div className="animate-fadeIn" style={{ display: 'flex', height: 'calc(100vh - 160px)', overflow: 'hidden' }}>
       {/* Sidebar */}
       <div style={{ width: '300px', background: '#1e293b', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ position: 'relative' }}>
             <input type="text" placeholder="Search Industries" style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '8px', border: 'none', background: 'white' }} />
             <SearchIcon size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
             {[{ name: 'Tech Innovations', status: 'Online', selected: false }, { name: 'Technova Solutions', status: 'Last seen 10m ago', selected: true }, { name: 'FutureSoft Technologies', status: 'Offline', selected: false }].map((chat, i) => (
               <div key={i} onClick={() => setSelectedChat(chat.name)} style={{ display: 'flex', gap: '1rem', alignItems: 'center', cursor: 'pointer', opacity: chat.selected ? 1 : 0.6 }}>
                  <img src={`https://ui-avatars.com/api/?name=${chat.name}&background=random`} alt={chat.name} style={{ width: '45px', height: '45px', borderRadius: '50%', border: '2px solid white' }} />
                  <div><h4 style={{ margin: 0, color: 'white', fontSize: '0.95rem', fontWeight: 600 }}>{chat.name}</h4><p style={{ margin: 0, color: '#94a3b8', fontSize: '0.75rem' }}>{chat.status}</p></div>
               </div>
             ))}
          </div>
          <button onClick={() => setActiveItem('Dashboard')} style={{ marginTop: 'auto', background: '#93c5fd', color: '#1e293b', border: 'none', padding: '0.6rem', borderRadius: '6px', fontWeight: 700, fontSize: '0.85rem' }}>Go Back</button>
       </div>

       {/* Chat Area */}
       <div style={{ flex: 1, background: '#d1d5db', display: 'flex', flexDirection: 'column' }}>
          <header style={{ background: 'white', padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <img src={`https://ui-avatars.com/api/?name=${selectedChat}&background=random`} alt={selectedChat} style={{ width: '45px', height: '45px', borderRadius: '50%' }} />
             <div><h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>{selectedChat}</h3><p style={{ margin: 0, color: '#1e293b', fontSize: '0.85rem', fontWeight: 600, opacity: 0.8 }}>Online</p></div>
          </header>
          <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
             <div style={{ alignSelf: 'flex-start', maxWidth: '70%' }}>
                <div style={{ background: 'white', padding: '1.25rem 1.5rem', borderRadius: '15px 15px 15px 0', fontWeight: 600, color: '#000' }}>
                   Congratulations you have been shortlisted for the Software intern role.
                </div>
                <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 700, marginTop: '0.5rem', display: 'block' }}>10:15 AM</span>
             </div>
             <div style={{ alignSelf: 'flex-end', maxWidth: '70%' }}>
                <div style={{ background: '#d7c49e', padding: '1.25rem 1.5rem', borderRadius: '15px 15px 0 15px', fontWeight: 600, color: '#000' }}>
                   Thankyou I am exited for this Opportunity.
                </div>
                <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 700, marginTop: '0.5rem', display: 'block', textAlign: 'right' }}>10:17 AM</span>
             </div>
             <div style={{ alignSelf: 'flex-start', maxWidth: '420px', background: 'white', padding: '1.75rem', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', color: '#000' }}>
                <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800, fontSize: '1.1rem', color: '#000' }}>Interview Invitation</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 700, color: '#000' }}><div style={{ background: '#fee2e2', padding: '6px', borderRadius: '6px' }}><Calendar size={18} color="#ef4444" /></div>Date : March 15</div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 700, color: '#000' }}><div style={{ background: '#fee2e2', padding: '6px', borderRadius: '6px' }}><Clock size={18} color="#ef4444" /></div>Time : 10:30 AM</div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 700, color: '#000' }}><div style={{ background: '#e2e8f0', padding: '6px', borderRadius: '6px' }}><Globe size={18} color="#000" /></div>Mode : Online</div>
                </div>
                <a href="#" style={{ color: '#3b82f6', fontWeight: 700, display: 'block', marginBottom: '1.5rem', textDecoration: 'none', fontSize: '0.9rem' }}>zoom Link: zoom.com/interview121</a>
                <div style={{ display: 'flex', gap: '0.75rem' }}><button style={{ flex: 1, padding: '0.6rem', background: '#4ade80', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.85rem' }}>Accept</button><button style={{ flex: 1, padding: '0.6rem', background: '#fed7aa', color: '#d97706', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.85rem' }}>Reschedule</button><button style={{ flex: 1, padding: '0.6rem', background: '#fca5a5', color: '#ef4444', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.85rem' }}>Decline</button></div>
             </div>
          </div>
          <footer style={{ background: 'white', padding: '1rem 1.5rem', display: 'flex', gap: '1rem' }}><input type="text" placeholder="Type your Message..." style={{ flex: 1, padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0' }} /><button style={{ background: '#d7c49e', color: '#1e293b', border: 'none', padding: '0 1.5rem', borderRadius: '8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Send size={18} /> Send</button></footer>
       </div>
    </div>
  );

  return (
    <div className="industry-dashboard-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f8fafc' }}>
      <header style={{ background: '#1d8cf8', padding: '0.75rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
           <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>InternshipHub</h2>
           <span style={{ fontSize: '1.3rem', fontWeight: 700, opacity: 0.9 }}>{activeItem}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <input type="text" placeholder="Search Here" style={{ width: '100%', padding: '0.5rem 1rem 0.5rem 2.5rem', borderRadius: '8px', border: 'none', background: 'white', color: '#1e293b', fontWeight: 600 }} />
            <SearchIcon size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          </div>
          <Bell size={24} onClick={() => setActiveItem('Notifications')} style={{ cursor: 'pointer' }} />
          <MessageSquare size={24} onClick={() => setActiveItem('Messages')} style={{ cursor: 'pointer' }} />
          <User size={28} onClick={() => setActiveItem('Profile')} style={{ cursor: 'pointer' }} />
        </div>
      </header>
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: '280px', background: '#e3f2fd', borderRight: '1px solid #bbdefb', padding: '1.5rem 0' }}>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {sidebarItems.map((item, i) => (
              <li 
                key={i} 
                onClick={() => item.action ? item.action() : setActiveItem(item.label)} 
                style={{ 
                  padding: '1rem 2rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  cursor: 'pointer',                  
                  background: activeItem === item.label ? 'transparent' : 'transparent', 
                  color: activeItem === item.label ? '#1d8cf8' : '#1e293b', 
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  borderLeft: activeItem === item.label ? '6px solid #1d8cf8' : '6px solid transparent'
                }}
              >
                <item.icon size={22} /> {item.label}
              </li>
            ))}
          </ul>
        </aside>
        <main style={{ flex: 1, padding: (activeItem === 'Messages' || activeItem === 'Post Internship') ? '0' : '2.5rem', background: '#f8fafc' }}>
           <div style={{ padding: (activeItem === 'Post Internship' || activeItem === 'Profile' || activeItem === 'Set Up Profile') ? '2.5rem' : '0' }}>
              {activeItem === 'Dashboard' && renderDashboard()}
              {activeItem === 'Manage Internship' && renderManageInternship()}
              {activeItem === 'Set Up Profile' && renderSetUpProfile()}
              {activeItem === 'Profile' && renderProfile()}
              {activeItem === 'Applications' && renderApplications()}
              {activeItem === 'Notifications' && renderNotifications()}
              {activeItem === 'Analytics' && renderAnalytics()}
              {activeItem === 'Schedule Interview' && renderScheduleInterview()}
              {activeItem === 'Messages' && renderMessages()}
              {activeItem === 'Post Internship' && renderPostInternship()}
           </div>
           {showViewModal && renderViewInternshipModal()}
           {showApplicantModal && renderApplicantProfileModal()}
        </main>
      </div>
      <footer style={{ background: '#1d8cf8', color: 'white', textAlign: 'center', padding: '1rem', fontWeight: 800 }}>© 2026 InternshipHub | All rights reserved</footer>
    </div>
  );
};

export default IndustryDashboard;
