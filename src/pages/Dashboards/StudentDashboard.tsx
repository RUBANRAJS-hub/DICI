import { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useDatabase } from '../../hooks/useDatabase';
import { useNavigate } from 'react-router-dom';
import { 
  Search, FileText, BarChart2, MessageSquare, 
  User, LogOut, Bell, Search as SearchIcon, Calendar, Star, Clock, Home, Video, Mail, CheckCircle, 
  MapPin, DollarSign, Edit2, File, ChevronRight, ShieldCheck, Award, AlertCircle, RefreshCcw, Send, Save, Download, ChevronDown, Briefcase
} from 'lucide-react';
import Modal from '../../components/common/Modal';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const receiptRef = useRef<HTMLDivElement>(null);

  useState(() => {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      navigate('/signup');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'student') {
      navigate('/');
      return;
    }
  });

  const [activeItem, setActiveItem] = useState('Dashboard');
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [appFilter, setAppFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyStep, setApplyStep] = useState(1);
  const [selectedInternship, setSelectedInternship] = useState<any>(null);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppDetails, setSelectedAppDetails] = useState<any>(null);

  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);

  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) setCurrentUser(JSON.parse(userStr));
  }, []);

  const handlePayment = async () => {
    try {
      const response = await fetch('http://localhost:8000/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 2000 })
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to create order");
      }
      const order = await response.json();

      const options = {
        key: "rzp_live_SphixjOUH6jCYh",
        amount: order.amount,
        currency: order.currency,
        name: "InternshipHub",
        description: "Internship Registration Fee",
        order_id: order.id,
        handler: async (response: any) => {
          const verifyRes = await fetch('http://localhost:8000/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
          
          if (verifyRes.ok) {
            setApplyStep(4);
          } else {
            alert("Payment verification failed! Please contact support.");
          }
        },
        prefill: {
          name: currentUser?.name || "Candidate",
          email: currentUser?.email || "",
          contact: currentUser?.phone || ""
        },
        theme: { color: "#1d8cf8" }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error("Payment error:", err);
      alert("Payment Error: " + (err.message || "Something went wrong"));
    }
  };

  const handleDownloadReceipt = async () => {
    if (!receiptRef.current) return;
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`Internship_Receipt_${selectedInternship?.title || 'Registration'}.pdf`);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download receipt.");
    }
  };

  const { getAllInternships, getStudentMeetings, getStudentApplied } = useDatabase();
  const [internships, setInternships] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [appliedInternships, setAppliedInternships] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const userStr = localStorage.getItem('currentUser');
      if (!userStr) return;
      const user = JSON.parse(userStr);

      try {
        const [allInternships, allMeetings, allApplied] = await Promise.all([
          getAllInternships(),
          getStudentMeetings(user.email),
          getStudentApplied(user.email)
        ]);
        setInternships(allInternships);
        setMeetings(allMeetings);
        setAppliedInternships(allApplied);
      } catch (err) {
        console.error('Failed to fetch student data:', err);
      }
    };
    fetchData();
  }, []);

  const handleMeetingAction = async (action: string, meetingId?: string) => {
    if (!meetingId && meetings.length > 0) {
      meetingId = meetings[0]._id;
    }

    if (!meetingId) {
      alert(`Meeting ID not found. Action: ${action}`);
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/student/meeting/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId, status: action })
      });

      if (response.ok) {
        alert(`Interview ${action}ed! The company has been notified.`);
        // Refresh meetings list
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
          const user = JSON.parse(userStr);
          const allMeetings = await getStudentMeetings(user.email);
          setMeetings(allMeetings);
        }
      } else {
        const err = await response.json();
        alert(`Failed to update meeting: ${err.detail || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error updating meeting:', err);
      alert('Network error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const openApplyModal = (intern: any) => {
    setSelectedInternship(intern);
    setApplyStep(1);
    setIsApplyModalOpen(true);
  };

  const openDetailsModal = (app: any) => {
    setSelectedAppDetails(app);
    setIsDetailsModalOpen(true);
  };

  const sidebarItems = [
    { icon: Home, label: 'Dashboard' },
    { icon: Search, label: 'Browse Internship' },
    { icon: FileText, label: 'My Applications' },
    { icon: BarChart2, label: 'Insights' },
    { icon: MessageSquare, label: 'Messages' },
    { icon: User, label: 'My Profile' },
    { icon: LogOut, label: 'Log Out', action: handleLogout },
  ];

  const chatList = [
    { id: 1, name: 'Technova Solutions', status: 'Online', lastSeen: '', online: true, logo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&h=100&fit=crop', msgs: [
      { type: 'in', text: 'Congratulations! you have been selected for the internship interview round. Our team will contact you soon.', time: 'Today 10:30 AM' },
      { type: 'in', text: 'Please prepare your resume and be ready for the interview discussion.', time: 'Today 10:32 AM' },
      { type: 'out', text: 'Thank you! I\'m glad to be selected. I\'ll be ready for the interview and look forward to your call.', time: 'Today 10:34 AM' }
    ]},
    { id: 2, name: 'NexaTechPvt Ltd', status: 'Last seen 10m ago', lastSeen: '10m ago', online: true, logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop', msgs: [
      { type: 'in', text: 'Dear candidate, thank you for applying for the internship position at Nexa Tech Pvt Ltd.', time: 'Today 11:11 AM' },
      { type: 'in', text: 'Our recruitment team is currently reviewing your profile and academic details.', time: 'Today 11:12 AM' },
      { type: 'in', text: 'If your profile meets our requirements, you will be contacted for the next stage of the selection process.', time: 'Today 11:13 AM' },
      { type: 'in', text: 'Thank you for your interest in NexaTech Pvt Ltd. We wish you the best in your internship journey.', time: 'Today 11:14 AM' }
    ]},
    { id: 3, name: 'FutureSoft Technologies', status: 'Online', lastSeen: '', online: true, logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100&h=100&fit=crop', msgs: [
      { type: 'in', text: 'Dear candidate, your profile matches our internship requirements for the software Development intern position.', time: 'Today 09:15 AM' },
      { type: 'in', text: 'you have been shortlisted for the next stage of the internship selection process.', time: 'Today 09:18 AM' },
      { type: 'in', text: 'Our recruitment team will contact you soon with the interview schedule.', time: 'Today 09:20 AM' },
      { type: 'in', text: 'Please ensure your resume and academic details are updated in the InternshipHub portal.', time: 'Today 09:21 AM' }
    ]},
  ];

  // --- MODAL CONTENT RENDERERS ---

  const renderSaveSuccessContent = () => (
    <div className="animate-fadeIn" style={{ background: '#fdf4e3', padding: '3rem', borderRadius: '12px', textAlign: 'center' }}>
       <h3 style={{ color: '#1d8cf8', marginBottom: '2rem', fontWeight: 800 }}>Save</h3>
       <div style={{ 
         background: 'white', 
         padding: '2rem 3rem', 
         borderRadius: '16px', 
         border: '1px solid #1e293b', 
         display: 'inline-block',
         boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
       }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            margin: '0 auto 1.5rem',
            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)'
          }}>
             <Save size={40} color="white" />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '2rem' }}>Saved Successfully</h2>
          <button 
            onClick={() => setIsSaveSuccessOpen(false)}
            style={{ 
              padding: '0.6rem 2.5rem', 
              background: '#f87171', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              fontWeight: 800, 
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(248, 113, 113, 0.3)'
            }}
          >
            Ok
          </button>
       </div>
    </div>
  );

  const renderEditProfileContent = () => (
    <div className="animate-fadeIn" style={{ padding: '1rem' }}>
       <h3 style={{ color: '#1d8cf8', textAlign: 'center', marginBottom: '2rem', fontWeight: 600 }}>Create your professional profile</h3>
       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Full Name</label>
            <input type="text" placeholder="Enter your Full Name" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Email</label>
            <input type="email" placeholder="Enter your email" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Location</label>
            <input type="text" placeholder="city, state." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Phone Number</label>
            <input type="text" placeholder="Enter your email" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Resume</label>
            <input type="text" placeholder="Upload your resume" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Skills</label>
            <input type="text" placeholder="html,css,java..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>College</label>
            <input type="text" defaultValue="SRM Engineering College" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Department</label>
            <input type="text" defaultValue="MCA" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Year</label>
            <input type="text" defaultValue="II" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#e2e8f0' }} />
          </div>
       </div>
       <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
          <button 
            onClick={() => setIsEditProfileOpen(false)}
            style={{ padding: '0.75rem 4rem', borderRadius: '8px', background: '#ef4444', color: 'white', border: 'none', fontWeight: 800, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button 
            onClick={() => { setIsEditProfileOpen(false); setIsSaveSuccessOpen(true); }}
            style={{ padding: '0.75rem 4rem', borderRadius: '8px', background: '#0ea5e9', color: 'white', border: 'none', fontWeight: 800, cursor: 'pointer' }}
          >
            Save
          </button>
       </div>
    </div>
  );

  const renderDetailsModalContent = () => {
    if (!selectedAppDetails) return null;
    const { title, company, status, location, duration, stipend, logo } = selectedAppDetails;

    return (
      <div className="animate-fadeIn" style={{ background: '#fdf4e3', padding: '2.5rem', borderRadius: '12px', textAlign: 'center' }}>
        <h3 style={{ color: '#000', marginBottom: '2rem', fontWeight: 600 }}>View Details</h3>
        
        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'white', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
           <img src={logo || "https://via.placeholder.com/100"} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', fontWeight: 800 }}>{title}</h2>
        <p style={{ margin: '0 0 1.5rem 0', color: '#64748b', fontWeight: 600 }}>{company}</p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem', color: '#475569', fontWeight: 600, fontSize: '0.95rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={18} color="#ef4444" /> {location || 'Chennai'}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={18} color="#f59e0b" /> {duration || '3 Months'}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><DollarSign size={18} color="#22c55e" /> {stipend || '₹ 12,000/Month'}</span>
        </div>

        {status === 'Shortlisted' && (
          <>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ width: '60px', height: '60px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                 <Award size={32} color="#f59e0b" />
              </div>
              <h3 style={{ color: '#000', margin: '0 0 0.5rem 0', fontWeight: 800 }}>Congratulations!</h3>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '1.1rem', color: '#000' }}>You have been shortlisted for the {title} role at {company}</p>
            </div>
            <p style={{ color: '#000', fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
               Collaborate with teams to build responsive and scalable web applications.
            </p>
            <h4 style={{ color: '#000', marginBottom: '1rem', fontWeight: 800 }}>Interview Details</h4>
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '15px', border: '1px solid #e2e8f0', marginBottom: '2rem' }}>
              <p style={{ color: '#3b82f6', fontWeight: 700, margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>
                zoom Link: <a href="https://zoom.com/interview121" target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'underline' }}>zoom.com/interview121</a>
              </p>
              {(() => {
                const meeting = meetings.find(m => m.company === company || m.title.includes(title));
                return (
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                     <button onClick={() => handleMeetingAction('Accept', meeting?._id)} style={{ padding: '0.8rem 1.8rem', background: '#4ade80', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(74, 222, 128, 0.3)' }}>Accept</button>
                     <button onClick={() => handleMeetingAction('Reschedule', meeting?._id)} style={{ padding: '0.8rem 1.8rem', background: '#fed7aa', color: '#9a3412', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(254, 215, 170, 0.3)' }}>Reschedule</button>
                     <button onClick={() => handleMeetingAction('Decline', meeting?._id)} style={{ padding: '0.8rem 1.8rem', background: '#fecaca', color: '#991b1b', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(254, 202, 202, 0.3)' }}>Decline</button>
                  </div>
                );
              })()}
            </div>
            
            <h4 style={{ color: '#000', marginBottom: '1rem', fontWeight: 800 }}>Skills Required</h4>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              {['HTML', 'CSS', 'JAVA SCRIPT', 'MERN'].map((s, i) => (
                <span key={i} style={{ padding: '0.4rem 1.25rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>{s}</span>
              ))}
            </div>
          </>
        )}

        {status === 'Rejected' && (
          <>
            <div style={{ marginBottom: '1.5rem' }}>
               <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', border: '2px solid #ef4444' }}>
                  <AlertCircle size={48} color="#ef4444" />
               </div>
               <p style={{ fontWeight: 600, fontSize: '1.1rem', color: '#1e293b' }}>
                 Your application for the {title} position at {company} has been Rejected.
               </p>
            </div>
            <h4 style={{ color: '#1d8cf8', marginBottom: '1rem', fontWeight: 800, textAlign: 'left' }}>Job Description</h4>
            <p style={{ textAlign: 'left', color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6' }}>
               Currently enrolled in marketing business or related field
            </p>
          </>
        )}

        {status === 'Pending' && (
          <>
            <div style={{ marginBottom: '1.5rem' }}>
               <div style={{ width: '80px', height: '80px', background: '#fef3c7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', border: '2px solid #f59e0b' }}>
                  <RefreshCcw size={40} color="#f59e0b" className="animate-spin-slow" />
               </div>
               <p style={{ fontWeight: 600, fontSize: '1.1rem', color: '#1e293b' }}>
                 Your application for the {title} position at {company} is currently Underreview.
               </p>
            </div>
            <h4 style={{ color: '#1d8cf8', marginBottom: '1rem', fontWeight: 800, textAlign: 'left' }}>Job Description</h4>
            <p style={{ textAlign: 'left', color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6' }}>
               Proficiency in design tools like Figma, Sketch or Adobe XD.
            </p>
          </>
        )}
      </div>
    );
  };

  const renderSummaryModalContent = () => (
    <div className="animate-fadeIn" style={{ background: '#fdf4e3', padding: '2.5rem', borderRadius: '12px', color: '#000' }}>
       <h3 style={{ color: '#000', textAlign: 'center', marginBottom: '2.5rem', fontWeight: 800 }}>Active Applicant Summary</h3>
       
       <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
         <div>
           <h4 style={{ color: '#000', marginBottom: '1rem', fontWeight: 700 }}>Current Active Applications</h4>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ fontWeight: 600, color: '#000' }}>Frontend Developer Intern</span>
               <span style={{ padding: '0.2rem 0.8rem', background: '#f0fdf4', color: '#22c55e', border: '1px solid #22c55e', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>Shortlisted</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ fontWeight: 600, color: '#000' }}>UI/UX Designer Intern</span>
               <span style={{ padding: '0.2rem 0.8rem', background: '#fffbeb', color: '#f59e0b', border: '1px solid #f59e0b', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>Pending</span>
             </div>
           </div>
         </div>
 
         <div>
           <h4 style={{ color: '#000', marginBottom: '0.5rem', fontWeight: 700 }}>Upcoming Interviews</h4>
           <p style={{ margin: 0, fontWeight: 600, color: '#000' }}>UI/UX Designer - 5 March 2026 - 10:30 AM (Offline)</p>
         </div>
 
         <div>
           <h4 style={{ color: '#000', marginBottom: '0.5rem', fontWeight: 700 }}>Recent Notification</h4>
           <p style={{ margin: '0 0 0.25rem 0', fontWeight: 600, color: '#000' }}>Your application has been shortlisted.</p>
           <p style={{ margin: 0, fontWeight: 600, color: '#000' }}>Interview scheduled successfully.</p>
         </div>
 
         <div>
           <h4 style={{ color: '#000', marginBottom: '0.5rem', fontWeight: 700 }}>Profile Complition</h4>
           <p style={{ margin: 0, fontWeight: 600, color: '#000' }}>85 % Completed - Add 1 more project to improve chances.</p>
         </div>
       </div>
    </div>
  );

  // --- APPLY MODAL STEPS ---

  const renderApplyStep1 = () => (
    <div className="animate-fadeIn" style={{ background: '#fdf4e3', padding: '2rem', borderRadius: '12px' }}>
      <h3 style={{ textAlign: 'center', color: '#1d8cf8', marginBottom: '2rem', fontWeight: 600 }}>Apply Internship</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[
          { label: 'Full Name', value: 'Arun' },
          { label: 'Email Address', value: 'arun@gmail.com' },
          { label: 'Gender', value: 'Male' },
          { label: 'DOB', value: '01-11-2001' },
          { label: 'Phone Number', value: '4151172031' },
          { label: 'College', value: 'SRM Enginnering' },
          { label: 'Degree', value: 'Ug' },
          { label: 'Department', value: 'BCA' },
        ].map((field, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', alignItems: 'center' }}>
            <label style={{ fontWeight: 600, color: '#475569' }}>{field.label}</label>
            <input 
              type="text" 
              defaultValue={field.value} 
              style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' }} 
            />
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button 
          onClick={() => setApplyStep(2)}
          style={{ padding: '0.6rem 2rem', background: '#e0e7ff', border: 'none', borderRadius: '20px', color: '#1e293b', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 auto' }}
        >
          <ChevronRight size={20} /> NEXT
        </button>
      </div>
    </div>
  );

  const renderApplyStep2 = () => (
    <div className="animate-fadeIn" style={{ background: '#fdf4e3', padding: '2rem', borderRadius: '12px' }}>
      <h3 style={{ textAlign: 'center', color: '#1d8cf8', marginBottom: '2rem', fontWeight: 600 }}>Apply Internship</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[
          { label: 'Year of Study', value: 'II Year' },
          { label: 'Skills', value: 'Html,css,react' },
          { label: 'Experience Level', value: '0 Experience' },
          { label: 'Resume Upload', type: 'file' },
          { label: 'Prefered Start Date', value: '07-2-2026' },
          { label: 'Prefered End Date', value: '07-8-2026' },
        ].map((field, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', alignItems: 'center' }}>
            <label style={{ fontWeight: 600, color: '#475569' }}>{field.label}</label>
            {field.type === 'file' ? (
               <input type="file" style={{ padding: '0.4rem', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
            ) : (
              <input 
                type="text" 
                defaultValue={field.value} 
                style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white' }} 
              />
            )}
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button 
          onClick={() => setApplyStep(3)}
          style={{ padding: '0.75rem 3rem', background: '#334155', border: 'none', borderRadius: '8px', color: 'white', fontWeight: 800, cursor: 'pointer', margin: '0 auto' }}
        >
          Sumbit
        </button>
      </div>
    </div>
  );

  const renderApplyStep3 = () => (
    <div className="animate-fadeIn" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
      <div style={{ background: '#fdf4e3', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
         <h2 style={{ color: '#1d8cf8', marginBottom: '1rem', fontSize: '1.5rem' }}>Payment</h2>
         <p style={{ color: '#475569', marginBottom: '2rem', fontWeight: 600 }}>Complete your internship registration by entering your payment details.</p>
         
         <div style={{ display: 'flex', gap: '2rem', borderBottom: '2px solid #e2e8f0', marginBottom: '2rem' }}>
           <button style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 800, paddingBottom: '0.5rem', borderBottom: '2px solid #ef4444', cursor: 'pointer' }}>Payment Method</button>
         </div>

          <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2rem', textAlign: 'center' }}>
            <img 
              src="https://razorpay.com/assets/razorpay-glyph.svg" 
              alt="Razorpay" 
              style={{ width: '40px', marginBottom: '1rem' }} 
            />
            <h3 style={{ margin: '0 0 1rem 0' }}>Razorpay Secure Payment</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              You will be redirected to Razorpay's secure checkout to complete your transaction.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', color: '#1d8cf8', fontWeight: 700 }}>
              <span>UPI</span> • <span>Cards</span> • <span>Netbanking</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#1d8cf8', fontSize: '0.85rem', marginBottom: '2rem', fontWeight: 600 }}>
             <ShieldCheck size={24} />
             <span>Secured by Razorpay. 256-bit SSL encryption.</span>
          </div>

          <button 
            onClick={handlePayment}
            style={{ width: '60%', padding: '1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer', display: 'block', margin: '0 auto 1.5rem' }}
          >
            Pay Now
          </button>
          <div style={{ textAlign: 'center', color: '#1e293b', fontWeight: 700, fontSize: '0.9rem' }}>
             🔒 SSL Secure Payment
          </div>
      </div>

      <div style={{ background: '#fdf4e3', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ color: '#1d8cf8', textAlign: 'center', marginBottom: '2rem', fontWeight: 800 }}>Order Summary</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Internship</label>
            <div style={{ padding: '0.75rem', background: 'white', borderRadius: '8px', color: '#1d8cf8', fontWeight: 600, textAlign: 'center' }}>{selectedInternship?.title || 'Cyber Security'}</div>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Company</label>
            <div style={{ padding: '0.75rem', background: 'white', borderRadius: '8px', color: '#1d8cf8', fontWeight: 600, textAlign: 'center' }}>{selectedInternship?.company || 'Tech Nova Solutions'}</div>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Duration</label>
            <div style={{ padding: '0.75rem', background: 'white', borderRadius: '8px', color: '#1d8cf8', fontWeight: 600, textAlign: 'center' }}>{selectedInternship?.duration || '6 Months'}</div>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '0.5rem' }}>Total</label>
            <div style={{ padding: '0.75rem', background: 'white', borderRadius: '8px', color: '#1d8cf8', fontWeight: 600, textAlign: 'center' }}>2000</div>
          </div>
        </div>
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <img src="https://razorpay.com/assets/razorpay-logo.svg" alt="Razorpay" style={{ width: '120px', marginBottom: '1rem' }} />
          <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Secured by Razorpay</p>
        </div>
      </div>
    </div>
  );

  const renderApplyStep4 = () => (
    <div className="animate-fadeIn" style={{ textAlign: 'center', padding: '2rem' }}>
       <h1 style={{ color: '#1d8cf8', marginBottom: '2rem', fontSize: '2rem', fontWeight: 800 }}>Registration Successfull</h1>
       <div style={{ 
         background: 'white', 
         padding: '3rem', 
         borderRadius: '24px', 
         boxShadow: '0 10px 40px rgba(0,0,0,0.1)', 
         maxWidth: '600px', 
         margin: '0 auto',
         border: '1px solid #e2e8f0'
       }} ref={receiptRef}>
          <div style={{ width: '80px', height: '80px', background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', border: '4px solid #22c55e' }}>
            <CheckCircle size={48} color="#22c55e" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', lineHeight: '1.4' }}>
            Thank you for the Registration. The registration has been Successfully Completed.
          </h2>

          <div style={{ background: '#e0f2fe', padding: '2rem', borderRadius: '16px', marginBottom: '2rem' }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: 800 }}>Order #TN678432</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Internship', val: selectedInternship?.title || 'Cyber Security' },
                { label: 'Company', val: selectedInternship?.company || 'Tech Nova Solutions' },
                { label: 'Duration', val: selectedInternship?.duration || '3 Months' },
                { label: 'Amount Paid', val: '2000' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', alignItems: 'center', textAlign: 'left' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{row.label}</span>
                  <div style={{ padding: '0.6rem', background: 'white', borderRadius: '8px', color: '#1d8cf8', fontWeight: 600, textAlign: 'center' }}>{row.val}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <button 
              onClick={handleDownloadReceipt}
              style={{ flex: 1, padding: '1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <Download size={20} /> Download
            </button>
            <button 
              onClick={() => { setIsApplyModalOpen(false); setApplyStep(1); }}
              style={{ flex: 1, padding: '1rem', background: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}
            >
              Dashboard
            </button>
          </div>
          <div style={{ color: '#1e293b', fontWeight: 700, fontSize: '1rem' }}>
            🔒 SSL Secure Payment
          </div>
       </div>
    </div>
  );

  // --- MAIN RENDER FUNCTIONS ---

  const renderDashboard = () => (
    <>
      <h2 style={{ marginBottom: '2.5rem', fontSize: '2rem', fontWeight: 800, color: '#1e293b' }}>
        Welcome back, <span style={{ fontWeight: 400, color: '#64748b' }}>Jasmine!</span>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Applied Internship', value: '12', color: '#fdf2f8', accent: '#ec4899', icon: FileText },
          { label: 'Pending', value: '05', color: '#fffbeb', accent: '#f59e0b', icon: Clock },
          { label: 'Shortlisted', value: '03', color: '#eff6ff', accent: '#3b82f6', icon: Star },
          { label: 'Interview Scheduled', value: '02', color: '#f0fdf4', accent: '#22c55e', icon: Calendar },
        ].map((stat, i) => (
          <div key={i} style={{ 
            background: stat.color, 
            padding: '1.5rem', 
            borderRadius: '16px', 
            boxShadow: `0 4px 20px rgba(0,0,0,0.02)`,
            border: `1px solid ${stat.accent}15`,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ 
              background: 'white', 
              width: '36px', 
              height: '36px', 
              borderRadius: '10px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: stat.accent,
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
              <stat.icon size={20} />
            </div>
            <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: 800, color: '#1e293b' }}>{stat.value}</h2>
            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      <div style={{ 
        background: 'white', 
        borderRadius: '16px', 
        border: '1px solid #e2e8f0', 
        padding: '2rem',
        marginBottom: '2.5rem',
        boxShadow: '0 4px 25px rgba(0,0,0,0.03)'
      }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>Track your Internship Applications</h3>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
          <thead>
            <tr>
              <th style={{ padding: '1rem', background: '#d7c49e', color: '#1e293b', fontWeight: 700, borderRadius: '10px 0 0 10px', textAlign: 'left' }}>Internship</th>
              <th style={{ padding: '1rem', background: '#d7c49e', color: '#1e293b', fontWeight: 700, textAlign: 'left' }}>Company</th>
              <th style={{ padding: '1rem', background: '#d7c49e', color: '#1e293b', fontWeight: 700, textAlign: 'left' }}>Date</th>
              <th style={{ padding: '1rem', background: '#d7c49e', color: '#1e293b', fontWeight: 700, borderRadius: '0 10px 10px 0', textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {appliedInternships.map((row, i) => (
              <tr key={i} style={{ background: '#f0fdf4' }}>
                <td style={{ padding: '1.25rem 1rem', fontWeight: 600, borderRadius: '10px 0 0 10px' }}>{row.internshipTitle}</td>
                <td style={{ padding: '1.25rem 1rem', color: '#64748b' }}>Industry</td>
                <td style={{ padding: '1.25rem 1rem', color: '#64748b' }}>{new Date(row.appliedDate).toLocaleDateString()}</td>
                <td style={{ padding: '1.25rem 1rem', textAlign: 'center', borderRadius: '0 10px 10px 0' }}>
                  <span style={{ 
                    padding: '0.4rem 1rem', 
                    borderRadius: '8px', 
                    background: 'white', 
                    color: '#22c55e',
                    fontSize: '0.75rem', 
                    fontWeight: 700,
                    border: `1px solid #22c55e30`,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                  }}>{row.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ 
        background: 'linear-gradient(135deg, #d7c49e 0%, #c4b08a 100%)', 
        padding: '2rem 3rem', 
        borderRadius: '20px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        color: '#1e293b',
        boxShadow: '0 10px 30px rgba(215, 196, 158, 0.3)'
      }}>
        <div>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.3rem', fontWeight: 800 }}>Upcoming Interview</h3>
          <p style={{ margin: '0', fontSize: '1.1rem', fontWeight: 600, opacity: 0.9 }}>
            {meetings.length > 0 ? `${meetings[0].title} - ${meetings[0].company}` : 'No upcoming interviews'}
          </p>
          {meetings.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', opacity: 0.8 }}>
              <Calendar size={16} />
              <span style={{ fontSize: '0.95rem' }}>{meetings[0].date} | {meetings[0].time}</span>
            </div>
          )}
        </div>
        {meetings.length > 0 ? (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
             <button 
               onClick={() => handleMeetingAction('Accept')} 
               style={{ padding: '0.8rem 1.5rem', background: '#4ade80', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
             >
               Accept
             </button>
             <button 
               onClick={() => handleMeetingAction('Reschedule')} 
               style={{ padding: '0.8rem 1.5rem', background: '#fed7aa', color: '#9a3412', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
             >
               Reschedule
             </button>
             <button 
               onClick={() => handleMeetingAction('Decline')} 
               style={{ padding: '0.8rem 1.5rem', background: '#fecaca', color: '#991b1b', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
             >
               Decline
             </button>
             <button 
               onClick={() => setIsMeetingModalOpen(true)} 
               style={{ padding: '0.8rem 1.5rem', background: 'white', color: '#1e293b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}
             >
               View Details
             </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsMeetingModalOpen(true)}
            style={{ 
              padding: '1rem 2rem', 
              borderRadius: '12px', 
              border: 'none', 
              background: 'white', 
              color: '#1e293b',
              cursor: 'pointer', 
              fontWeight: 800,
              fontSize: '1rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
              transition: 'all 0.3s'
            }}
          >
            View Meeting
          </button>
        )}
      </div>
    </>
  );

  const renderBrowseIntern = () => (
    <div className="animate-fadeIn">
      {/* Premium Filter Bar */}
      <div style={{ 
        background: 'white', 
        padding: '1.25rem 2.5rem', 
        borderRadius: '20px', 
        display: 'flex', 
        alignItems: 'center',
        gap: '2rem', 
        marginBottom: '3rem', 
        boxShadow: '0 4px 25px rgba(0,0,0,0.04)',
        border: '1px solid #f1f5f9',
        flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', minWidth: '300px', flex: 2 }}>
           <Search size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
           <input 
             type="text" 
             placeholder="Search internships, roles or companies..." 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             style={{ width: '100%', padding: '0.8rem 1rem 0.8rem 3.5rem', borderRadius: '15px', border: '1px solid #e2e8f0', fontSize: '1rem', outline: 'none', background: '#f8fafc', transition: 'all 0.2s' }}
             onFocus={(e) => { e.currentTarget.style.borderColor = '#1d8cf8'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(29, 140, 248, 0.1)'; }}
             onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'; }}
           />
        </div>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flex: 3, justifyContent: 'flex-end' }}>
          {[
            { label: 'Location', icon: MapPin },
            { label: 'Category', icon: Briefcase },
            { label: 'Duration', icon: Clock },
            { label: 'Stipend', icon: DollarSign }
          ].map((f, i) => (
            <div key={i} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.6rem', 
              cursor: 'pointer', 
              color: '#1e293b', 
              fontWeight: 700,
              fontSize: '0.95rem',
              padding: '0.5rem 0.75rem',
              borderRadius: '10px',
              transition: 'background 0.2s'
            }}
            onClick={() => alert(`${f.label} filter options coming soon!`)}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
               <f.icon size={18} color="#1d8cf8" />
               <span>{f.label}</span>
               <ChevronDown size={14} style={{ marginTop: '2px', color: '#94a3b8' }} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {((internships.length > 0 ? internships : [
          {
            title: 'Frontend Developer Intern',
            company: 'ABC Technologies Pvt Ltd.',
            location: 'Chennai',
            duration: '3 Months',
            stipend: '₹ 5,000',
            tags: ['HTML', 'CSS', 'JAVA SCRIPT'],
            logo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&h=100&fit=crop'
          },
          {
            title: 'UI/UX Designer Intern',
            company: 'Creative Minds Studio Pvt Ltd.',
            location: 'Bangalore',
            duration: '4 Months',
            stipend: '₹10,000',
            tags: ['Figma', 'Adobe XD', 'Wireframing'],
            logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop'
          },
          {
            title: 'Data Analytics Intern',
            company: 'Insight Analytics Solutions',
            location: 'Hyderabad',
            duration: '6 Months',
            stipend: '₹15,000',
            tags: ['Python', 'SQL', 'Data Visualization'],
            logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100&h=100&fit=crop'
          }
        ]).filter(intern => 
            intern.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            intern.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            intern.location.toLowerCase().includes(searchTerm.toLowerCase())
        )).map((intern, i) => (
          <div key={i} style={{ 
            background: 'white', 
            padding: '2.5rem', 
            borderRadius: '20px', 
            border: '1px solid #f1f5f9', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            transition: 'transform 0.2s ease',
            cursor: 'default'
          }}>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.6rem', fontWeight: 700, color: '#1e293b' }}>{intern.title}</h3>
              <p style={{ margin: '0 0 1.5rem 0', color: '#94a3b8', fontWeight: 600, fontSize: '1.1rem' }}>{intern.company}</p>
              
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', color: '#475569', fontSize: '1rem', fontWeight: 600 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={20} color="#ef4444" /> {intern.location}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={20} color="#f59e0b" /> {intern.duration}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <DollarSign size={20} color="#22c55e" /> {intern.stipend}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                {intern.tags.map((tag, j) => (
                  <span key={j} style={{ 
                    padding: '0.4rem 1.25rem', 
                    background: '#f8fafc', 
                    borderRadius: '20px', 
                    fontSize: '0.8rem', 
                    fontWeight: 600, 
                    color: '#64748b',
                    border: '1px solid #e2e8f0',
                    textTransform: 'uppercase'
                  }}>{tag}</span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <button 
                  onClick={() => openApplyModal(intern)}
                  style={{ 
                    padding: '0.8rem 2.5rem', 
                    borderRadius: '12px', 
                    background: '#bde0fe', 
                    border: 'none', 
                    color: '#1e293b', 
                    fontWeight: 700, 
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(189, 224, 254, 0.4)'
                  }}
                >
                  Apply Now
                </button>
                <button 
                  style={{ 
                    padding: '0.8rem 2.5rem', 
                    borderRadius: '12px', 
                    background: 'white', 
                    border: '1px solid #e2e8f0', 
                    color: '#64748b', 
                    fontWeight: 700, 
                    cursor: 'pointer'
                  }}
                >
                  View Details
                </button>
              </div>
            </div>
            
            <div style={{ 
              width: '140px', 
              height: '140px', 
              borderRadius: '50%', 
              overflow: 'hidden', 
              border: '8px solid #f8fafc', 
              background: '#0f172a',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
            }}>
              <img src={intern.logo} alt="Logo" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMyApplications = () => {
    const appsToDisplay = (appliedInternships.length > 0 ? appliedInternships.map(a => ({
        title: a.internshipTitle,
        company: 'Industry Partner',
        date: new Date(a.appliedDate).toLocaleDateString(),
        time: 'Reviewing',
        status: a.status || 'Pending',
        color: a.status === 'Shortlisted' ? '#22c55e' : a.status === 'Rejected' ? '#ef4444' : '#f59e0b',
        bg: a.status === 'Shortlisted' ? '#f0fdf4' : a.status === 'Rejected' ? '#fef2f2' : '#fffbeb',
        logo: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=100&h=100&fit=crop'
    })) : [
      { title: 'Frontend Developer', company: 'ABC Technologies', date: 'Jan 20, 2026', time: '5:00 PM', status: 'Shortlisted', color: '#22c55e', bg: '#f0fdf4', logo: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=100&h=100&fit=crop' },
      { title: 'Digital Marketing', company: 'Marketify', date: 'Jan 20, 2026', time: '11:00 AM', status: 'Rejected', color: '#ef4444', bg: '#fef2f2', logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100&h=100&fit=crop' },
      { title: 'UI/UX Designer', company: 'Creative Minds', date: 'Jan 20, 2026', time: '2:10 PM', status: 'Pending', color: '#f59e0b', bg: '#fffbeb', logo: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=100&h=100&fit=crop' },
    ]).filter(app => appFilter === 'All' || app.status === appFilter);

    return (
      <div className="animate-fadeIn">
        <h2 style={{ marginBottom: '2.5rem', fontSize: '2rem', fontWeight: 800 }}>My Application</h2>
        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '3rem' }}>
          {['All', 'Pending', 'Shortlisted', 'Rejected'].map((tab) => (
            <button 
              key={tab} 
              onClick={() => setAppFilter(tab)}
              style={{ 
                padding: '0.75rem 2rem', 
                borderRadius: '12px', 
                border: 'none', 
                background: appFilter === tab ? '#1d8cf8' : '#f8f4f0', 
                color: appFilter === tab ? 'white' : '#475569',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: appFilter === tab ? '0 4px 15px rgba(29, 140, 248, 0.3)' : 'none'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          {appsToDisplay.length > 0 ? appsToDisplay.map((app, i) => (
            <div key={i} style={{ background: app.bg, padding: '2.5rem 1.5rem', borderRadius: '20px', textAlign: 'center', border: '1px solid #e2e8f0', transition: 'all 0.3s' }}>
               <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                  <img src={app.logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
               </div>
               <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', fontWeight: 800 }}>{app.title}</h3>
               <p style={{ margin: '0 0 1.5rem 0', color: '#64748b', fontWeight: 600 }}>{app.company}</p>
               <p style={{ margin: '0 0 0.25rem 0', fontWeight: 700 }}>{app.date}</p>
               <p style={{ margin: '0 0 2rem 0', color: '#94a3b8', fontSize: '0.85rem' }}>{app.time}</p>
               <div style={{ marginBottom: '1.5rem' }}>
                 <span style={{ padding: '0.4rem 1.5rem', borderRadius: '8px', border: `1px solid ${app.color}`, color: app.color, fontWeight: 700, fontSize: '0.75rem', background: 'white' }}>{app.status}</span>
               </div>
               <button 
                 onClick={() => openDetailsModal(app)}
                 style={{ padding: '0.6rem 1.5rem', borderRadius: '8px', border: '1px solid #1d8cf8', color: '#1d8cf8', background: 'transparent', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
               >
                 View Details
               </button>
            </div>
          )) : (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', background: '#f8fafc', borderRadius: '24px', border: '2px dashed #e2e8f0', color: '#64748b' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>No applications found for "{appFilter}"</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderInsights = () => (
    <div className="animate-fadeIn">
      <h2 style={{ marginBottom: '2.5rem', fontSize: '2rem', fontWeight: 800 }}>Insights</h2>
      <div 
        onClick={() => setIsSummaryModalOpen(true)}
        style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', border: '1px solid #e2e8f0', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer', transition: 'all 0.3s' }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1d8cf8'}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
      >
        <div>
          <h1 style={{ margin: '0 0 1rem 0', fontSize: '2.5rem', fontWeight: 800 }}>Jasmine S</h1>
          <p style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: 600, color: '#475569' }}>BCA | Final year</p>
          <p style={{ margin: '0', color: '#64748b' }}>Email : jas@gmail.com | Phone No : 7658945621</p>
        </div>
        <div style={{ background: '#fca5a5', padding: '0.75rem 2rem', borderRadius: '12px', color: '#7f1d1d', fontWeight: 800 }}>
          Active Applicant
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1d8cf8', marginBottom: '1.5rem', fontWeight: 800 }}>Academic Details</h3>
          <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><strong>College :</strong> <span>Mepco College</span></p>
          <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><strong>CGPA :</strong> <span>8.9/10</span></p>
          <p style={{ display: 'flex', justifyContent: 'space-between' }}><strong>Graduation Year :</strong> <span>2026</span></p>
        </div>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1d8cf8', marginBottom: '1.5rem', fontWeight: 800, textAlign: 'center' }}>Skills</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            {['HTML', 'CSS', 'MERN', 'JAVA SCRIPT'].map((s, i) => (
              <span key={i} style={{ padding: '0.5rem 1.25rem', border: '1px solid #e2e8f0', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 600 }}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{ background: 'white', padding: '2rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#1d8cf8', marginBottom: '1.5rem', fontWeight: 800 }}>Application Status</h3>
          {[
            { label: 'Selected', val: '75%', color: '#22c55e' },
            { label: 'Shortlisted', val: '40%', color: '#f59e0b' },
            { label: 'Rejected', val: '90%', color: '#ef4444' }
          ].map((s, i) => (
            <div key={i} style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                <span>{s.label}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px' }}>
                <div style={{ width: s.val, height: '100%', background: s.color, borderRadius: '4px' }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 800 }}>Internship Application History</h3>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 12px' }}>
          <thead>
            <tr style={{ color: '#1d8cf8', fontWeight: 700 }}>
              <th style={{ textAlign: 'left', paddingBottom: '1rem' }}>Internship</th>
              <th style={{ textAlign: 'left', paddingBottom: '1rem' }}>Company</th>
              <th style={{ textAlign: 'left', paddingBottom: '1rem' }}>Applied On</th>
              <th style={{ textAlign: 'center', paddingBottom: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { title: 'Frontend Developer', company: 'ABC Technologies', date: 'Jan 20, 2026', time: '05:00 PM', status: 'Shortlisted', color: '#22c55e', logo: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=100&h=100&fit=crop' },
              { title: 'UI/UX Designer', company: 'Creative Minds', date: 'Jan 20, 2026', time: '11:00 AM', status: 'Pending', color: '#f59e0b', logo: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=100&h=100&fit=crop' },
              { title: 'Data Analytics', company: 'Marketify', date: 'Jan 20, 2026', time: '02:10 PM', status: 'Rejected', color: '#ef4444', logo: 'https://images.unsplash.com/photo-1551288049-bbbda536639a?w=100&h=100&fit=crop' },
            ].map((row, i) => (
              <tr key={i} style={{ background: '#f8fafc', borderRadius: '12px', cursor: 'pointer' }} onClick={() => openDetailsModal(row)}>
                <td style={{ padding: '1.5rem 1rem', fontWeight: 700, borderRadius: '12px 0 0 12px' }}>{row.title}</td>
                <td style={{ padding: '1.5rem 1rem', color: '#475569', fontWeight: 600 }}>{row.company}</td>
                <td style={{ padding: '1.5rem 1rem' }}>
                   <div style={{ fontWeight: 700 }}>{row.date}</div>
                   <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{row.time}</div>
                </td>
                <td style={{ padding: '1.5rem 1rem', textAlign: 'center', borderRadius: '0 12px 12px 0' }}>
                  <span style={{ padding: '0.4rem 1.5rem', borderRadius: '8px', border: `1px solid ${row.color}30`, color: row.color, fontWeight: 700, fontSize: '0.75rem', background: 'white' }}>{row.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMessages = () => {
    const selectedData = selectedChat || chatList[0];

    return (
      <div className="animate-fadeIn" style={{ height: 'calc(100vh - 180px)', display: 'flex', background: '#f1f5f9', borderRadius: '24px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
         {/* Chat Sidebar */}
         <div style={{ width: '320px', background: '#101e47', color: 'white', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem' }}>
               <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                  <input type="text" placeholder="Search Industries" style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '8px', border: 'none', background: 'white', color: '#1e293b', fontSize: '0.85rem' }} />
                  <SearchIcon size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
               </div>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {chatList.map((chat) => (
                    <div 
                      key={chat.id} 
                      onClick={() => setSelectedChat(chat)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem', 
                        padding: '0.75rem', 
                        borderRadius: '12px', 
                        cursor: 'pointer',
                        background: selectedData.id === chat.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                        transition: 'all 0.2s'
                      }}
                    >
                       <div style={{ position: 'relative' }}>
                          <img src={chat.logo} alt="Logo" style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }} />
                          {chat.online && <div style={{ position: 'absolute', right: 0, bottom: 0, width: '12px', height: '12px', background: '#22c55e', borderRadius: '50%', border: '2px solid #101e47' }}></div>}
                       </div>
                       <div>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{chat.name}</div>
                          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{chat.status}</div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
            <div style={{ marginTop: 'auto', padding: '1.5rem' }}>
               <button 
                 onClick={() => setActiveItem('Dashboard')}
                 style={{ width: '100%', padding: '0.6rem', background: '#bde0fe', color: '#1e293b', border: 'none', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}
               >
                 Go Back
               </button>
            </div>
         </div>

         {/* Chat Area */}
         <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white' }}>
            {/* Header */}
            <div style={{ padding: '1rem 2rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1rem' }}>
               <img src={selectedData.logo} alt="Logo" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
               <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{selectedData.name}</h3>
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Online</span>
               </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: '#f8fafc' }}>
               {selectedData.msgs.map((m: any, i: number) => (
                 <div key={i} style={{ display: 'flex', justifyContent: m.type === 'in' ? 'flex-start' : 'flex-end' }}>
                    <div style={{ maxWidth: '70%' }}>
                       <div style={{ 
                         padding: '1rem 1.5rem', 
                         borderRadius: m.type === 'in' ? '0 20px 20px 20px' : '20px 0 20px 20px', 
                         background: m.type === 'in' ? '#e2c290' : '#87cefa',
                         color: '#1e293b',
                         fontWeight: 600,
                         boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                         lineHeight: '1.5'
                       }}>
                          {m.text}
                       </div>
                       <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem', textAlign: m.type === 'in' ? 'left' : 'right' }}>{m.time}</div>
                    </div>
                 </div>
               ))}
            </div>

            {/* Footer */}
            <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '1rem' }}>
               <input type="text" placeholder="Type your Message..." style={{ flex: 1, padding: '0.75rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
               <button style={{ padding: '0.75rem 2rem', background: '#e2c290', border: 'none', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, cursor: 'pointer' }}>
                  <Send size={20} /> Send
               </button>
            </div>
         </div>
      </div>
    );
  };

  const renderMyProfile = () => (
    <div className="animate-fadeIn">
      <h2 style={{ marginBottom: '2.5rem', fontSize: '2rem', fontWeight: 800 }}>My Profile</h2>
      <div style={{ background: 'white', padding: '3rem', borderRadius: '32px', border: '1px solid #e2e8f0', display: 'flex', gap: '4rem', alignItems: 'center', marginBottom: '2.5rem', position: 'relative' }}>
         <div style={{ width: '200px', height: '200px', borderRadius: '50%', overflow: 'hidden', border: '8px solid #f8fafc' }}>
           <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
         </div>
         <div>
           <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '3rem', fontWeight: 800 }}>Jasmine S</h1>
           <p style={{ margin: '0 0 1rem 0', fontSize: '1.25rem', color: '#64748b', fontWeight: 600 }}>jas@gmail.com</p>
           <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>BCA Student</p>
         </div>
         <button 
           onClick={() => setIsEditProfileOpen(true)}
           style={{ position: 'absolute', right: '3rem', top: '3rem', background: '#1d8cf8', color: 'white', border: 'none', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
         >
           <Edit2 size={24} />
         </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ background: '#fdf2f8', padding: '1.5rem 2rem', borderBottom: '1px solid #fce7f3' }}>
            <h3 style={{ margin: 0, color: '#1d8cf8', fontWeight: 800 }}>Personal Informations</h3>
          </div>
          <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>Email :</strong> <span style={{ color: '#475569' }}>jas@gmail.com</span></p>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>Phone :</strong> <span style={{ color: '#475569' }}>7658945621</span></p>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>Location :</strong> <span style={{ color: '#475569' }}>Chennai.</span></p>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ background: '#eff6ff', padding: '1.5rem 2rem', borderBottom: '1px solid #dbeafe' }}>
            <h3 style={{ margin: 0, color: '#1d8cf8', fontWeight: 800 }}>Education</h3>
          </div>
          <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>College :</strong> <span style={{ color: '#475569' }}>Mepco College</span></p>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>Dept :</strong> <span style={{ color: '#475569' }}>MCA</span></p>
            <p style={{ display: 'grid', gridTemplateColumns: '120px 1fr', margin: 0 }}><strong>Year :</strong> <span style={{ color: '#475569' }}>II</span></p>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ background: '#f8fafc', padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0, color: '#1d8cf8', fontWeight: 800 }}>Skills</h3>
          </div>
          <div style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            {['HTML', 'CSS', 'MERN', 'Python', 'React', 'Mongo DB'].map((s, i) => (
              <span key={i} style={{ padding: '0.6rem 1.5rem', background: '#f1f5f9', borderRadius: '12px', fontWeight: 700, color: '#475569', fontSize: '0.9rem' }}>{s}</span>
            ))}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ background: '#fdf2f8', padding: '1.5rem 2rem', borderBottom: '1px solid #fce7f3' }}>
            <h3 style={{ margin: 0, color: '#1d8cf8', fontWeight: 800 }}>Resume</h3>
          </div>
          <div style={{ padding: '4rem 2rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 2rem', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 10px rgba(0,0,0,0.02)', cursor: 'pointer' }}>
               <File color="#ef4444" size={32} />
               <span style={{ fontWeight: 600 }}>Resume_jas.pdf</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="student-dashboard-wrapper" style={{ 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: '100vh', 
      fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      color: '#000',
      background: '#f8fafc'
    }}>
      {/* Premium Dashboard Header */}
      <header style={{ 
        background: '#1d8cf8', 
        padding: '0.6rem 2rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        color: 'white',
        zIndex: 100,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.5px' }}>InternshipHub</h2>
          <span style={{ fontSize: '1.1rem', fontWeight: 500, opacity: 0.9 }}>{activeItem}</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Search Here..." 
              style={{ 
                padding: '0.4rem 2.5rem 0.4rem 1rem', 
                borderRadius: '8px', 
                border: 'none', 
                background: 'white', 
                width: '320px',
                fontSize: '0.9rem',
                color: '#1e293b',
                outline: 'none',
                transition: 'all 0.3s',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }} 
            />
            <SearchIcon size={16} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          </div>
          <button 
            onClick={() => setIsNotificationOpen(true)}
            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', transition: 'background 0.3s' }}
          >
            <Bell size={20} fill="currentColor" />
          </button>
          <button 
            onClick={() => setActiveItem('Messages')}
            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', transition: 'background 0.3s' }}
          >
            <MessageSquare size={20} fill="currentColor" />
          </button>
          <div 
            onClick={() => setIsProfileModalOpen(true)}
            style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '50%', 
              border: '2px solid rgba(255,255,255,0.5)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              transition: 'all 0.3s'
            }}
          >
            <User size={20} />
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Modern Sidebar */}
        <aside style={{ 
          width: '260px', 
          background: '#e3f2fd', 
          display: 'flex', 
          flexDirection: 'column',
          borderRight: '1px solid #bbdefb',
          transition: 'all 0.3s ease'
        }}>
          <div style={{ padding: '2rem 1.5rem', textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              borderRadius: '50%', 
              background: 'white', 
              margin: '0 auto 1rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: '2px solid #1d8cf8',
              boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
              cursor: 'pointer'
            }} onClick={() => setActiveItem('My Profile')}>
              <User size={36} color="#1d8cf8" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b', fontWeight: 700, cursor: 'pointer' }} onClick={() => setActiveItem('My Profile')}>Jasmine</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.25rem 0' }}>Spkc College BCA</p>
            
            <div style={{ marginTop: '1.5rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.4rem', fontWeight: 600, color: '#1d8cf8' }}>
                <span>Profile Completion</span>
                <span>70 %</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: '#cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '70%', height: '100%', background: '#1d8cf8', borderRadius: '4px', transition: 'width 1s ease-out' }}></div>
              </div>
            </div>
          </div>

          <nav style={{ flex: 1, padding: '0 1rem' }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {sidebarItems.map((item, i) => {
                const isActive = activeItem === item.label;
                return (
                  <li 
                    key={i} 
                    onClick={() => item.action ? item.action() : setActiveItem(item.label)}
                    style={{ 
                      padding: '0.8rem 1rem', 
                      borderRadius: '12px', 
                      marginBottom: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      color: isActive ? 'white' : (item.label === 'Log Out' ? '#ef4444' : '#475569'),
                      background: isActive ? '#1d8cf8' : 'transparent',
                      cursor: 'pointer',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '0.95rem',
                      transition: 'all 0.2s ease',
                      boxShadow: isActive ? '0 4px 12px rgba(29, 140, 248, 0.3)' : 'none'
                    }}
                  >
                    <item.icon size={22} />
                    {item.label}
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main style={{ flex: 1, padding: '2rem 3rem', background: 'white', overflowY: 'auto' }}>
           {activeItem === 'Dashboard' && renderDashboard()}
           {activeItem === 'Browse Internship' && renderBrowseIntern()}
           {activeItem === 'My Applications' && renderMyApplications()}
           {activeItem === 'Insights' && renderInsights()}
           {activeItem === 'Messages' && renderMessages()}
           {activeItem === 'My Profile' && renderMyProfile()}
        </main>
      </div>

      {/* Footer */}
      <footer style={{ 
        background: '#1d8cf8', 
        color: 'white', 
        textAlign: 'center', 
        padding: '1.25rem',
        fontSize: '1rem',
        fontWeight: 600,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)'
      }}>
        © 2026 InternshipHub | All rights reserved
      </footer>

      {/* MODALS */}
      <Modal 
        isOpen={isMeetingModalOpen} 
        onClose={() => setIsMeetingModalOpen(false)} 
        title="Meeting Details"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: '#1d8cf8', padding: '0.75rem', borderRadius: '10px', color: 'white' }}>
              <Video size={24} />
            </div>
            <div>
              <h4 style={{ margin: 0 }}>Web Developer Interview</h4>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>Infotech Pvt Ltd</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>Date</p>
              <p style={{ margin: 0, fontWeight: 600 }}>Feb 28, 2026</p>
            </div>
            <div style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>Time</p>
              <p style={{ margin: 0, fontWeight: 600 }}>10:30 AM</p>
            </div>
          </div>
          <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '15px', border: '1px solid #e2e8f0', marginTop: '1rem', textAlign: 'center' }}>
            <p style={{ color: '#3b82f6', fontWeight: 700, margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>
              zoom Link: <a href="https://zoom.com/interview121" target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'underline' }}>zoom.com/interview121</a>
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
               <button onClick={() => handleMeetingAction('Accept')} style={{ padding: '0.8rem 1.5rem', background: '#4ade80', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', flex: 1, minWidth: '100px' }}>Accept</button>
               <button onClick={() => handleMeetingAction('Reschedule')} style={{ padding: '0.8rem 1.5rem', background: '#fed7aa', color: '#9a3412', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', flex: 1, minWidth: '100px' }}>Reschedule</button>
               <button onClick={() => handleMeetingAction('Decline')} style={{ padding: '0.8rem 1.5rem', background: '#fecaca', color: '#991b1b', border: 'none', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', flex: 1, minWidth: '100px' }}>Decline</button>
            </div>
          </div>
          <button 
            onClick={() => {
              alert("Connecting to the interview room...");
              window.open('https://zoom.com/interview121', '_blank');
              setIsMeetingModalOpen(false);
            }}
            style={{ 
              width: '100%', 
              padding: '1rem', 
              background: '#1d8cf8', 
              color: 'white', 
              border: 'none', 
              borderRadius: '12px', 
              fontWeight: 700, 
              cursor: 'pointer', 
              marginTop: '1rem',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#1a7bd6'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#1d8cf8'}
          >
            <Video size={20} /> Join Meeting Now
          </button>
        </div>
      </Modal>

      <Modal 
        isOpen={isNotificationOpen} 
        onClose={() => setIsNotificationOpen(false)} 
        title="Notifications"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { title: 'Application Shortlisted', desc: 'Your application for UI Designer at Techsworld has been shortlisted.', icon: CheckCircle, color: '#22c55e' },
            { title: 'New Message', desc: 'You have a new message from HR at Infotech Pvt Ltd.', icon: Mail, color: '#3b82f6' }
          ].map((n, i) => (
            <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ color: n.color }}><n.icon size={20} /></div>
              <div>
                <h5 style={{ margin: 0, fontWeight: 700 }}>{n.title}</h5>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>{n.desc}</p>
              </div>
            </div>
          ))}
          <button style={{ width: '100%', padding: '0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#64748b', fontWeight: 600, cursor: 'pointer' }}>
            Mark all as read
          </button>
        </div>
      </Modal>

      <Modal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
        title="Account"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px', marginBottom: '1rem' }}>
             <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#1d8cf8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
               <User size={30} />
             </div>
             <div>
               <h4 style={{ margin: 0 }}>Jasmine S</h4>
               <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>jas@gmail.com</p>
             </div>
          </div>
          {[
            { label: 'My Profile', icon: User, action: () => setActiveItem('My Profile') },
            { label: 'Settings', icon: Edit2, action: () => {} },
            { label: 'Help Center', icon: Mail, action: () => {} },
            { label: 'Log Out', icon: LogOut, action: handleLogout, color: '#ef4444' }
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => { item.action(); setIsProfileModalOpen(false); }}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem', 
                padding: '0.8rem 1rem', 
                background: 'transparent', 
                border: 'none', 
                borderRadius: '10px', 
                cursor: 'pointer',
                color: item.color || '#1e293b',
                fontWeight: 600,
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </div>
      </Modal>

      {/* APPLY INTERNSHIP MODAL */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="InternshipHub"
        width={applyStep === 3 || applyStep === 4 ? '1000px' : '700px'}
      >
         {applyStep === 1 && renderApplyStep1()}
         {applyStep === 2 && renderApplyStep2()}
         {applyStep === 3 && renderApplyStep3()}
         {applyStep === 4 && renderApplyStep4()}
      </Modal>

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="InternshipHub"
        width="700px"
      >
        {renderDetailsModalContent()}
      </Modal>

      {/* ACTIVE SUMMARY MODAL */}
      <Modal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        title="InternshipHub"
        width="700px"
      >
        {renderSummaryModalContent()}
      </Modal>

      {/* EDIT PROFILE MODAL */}
      <Modal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="InternshipHub"
        width="900px"
      >
        {renderEditProfileContent()}
      </Modal>

      {/* SAVE SUCCESS MODAL */}
      <Modal
        isOpen={isSaveSuccessOpen}
        onClose={() => setIsSaveSuccessOpen(false)}
        title="InternshipHub"
        width="600px"
      >
        {renderSaveSuccessContent()}
      </Modal>
    </div>
  );
};

export default StudentDashboard;
