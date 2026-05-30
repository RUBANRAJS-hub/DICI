import { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Flag, 
  BarChart2, LogOut, Search as SearchIcon, Bell, 
  MessageSquare, User, GraduationCap, Building2, 
  ClipboardList, Edit2, Trash2, Eye,
  ArrowUpRight, Users, Briefcase, ArrowLeft,
  Check, X, MoreHorizontal, Phone, Globe, Mail, FileText
} from 'lucide-react';
import { useDatabase } from '../../hooks/useDatabase';
import type { DashboardStats, Student, Industry } from '../../types';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      navigate('/signup');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
  }, [navigate]);

  const { getDashboardStats, getAllIndustries, getAllStudents, getAllReports, getAllInternships } = useDatabase();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardStats, allStudents, allIndustries, allReports, allInternships] = await Promise.all([
          getDashboardStats(),
          getAllStudents(),
          getAllIndustries(),
          getAllReports(),
          getAllInternships()
        ]);
        
        setStats(dashboardStats);
        setStudents(allStudents);
        setIndustries(allIndustries);
        setReports(allReports);
        setInternships(allInternships);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      }
    };

    fetchData();
  }, []);

  const renderDashboard = () => (
    <div className="animate-fade-in">
      <h2 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: '700', letterSpacing: '-0.5px' }}>Welcome back, Admin</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
        {[
          { label: 'Total Students', value: stats?.totalStudents?.toString() || '0', color: 'hsla(207, 90%, 77%, 0.4)', icon: GraduationCap, textColor: '#1976D2' },
          { label: 'Total Industries', value: stats?.totalIndustries?.toString() || '0', color: 'hsla(123, 46%, 71%, 0.4)', icon: Building2, textColor: '#388E3C' },
          { label: 'Active Users', value: stats?.activeUsers?.toString() || '0', color: 'hsla(51, 100%, 80%, 0.4)', icon: Users, textColor: '#FBC02D' },
          { label: 'New Users (Month)', value: stats?.newUsersThisMonth?.toString() || '0', color: 'hsla(0, 73%, 77%, 0.4)', icon: ArrowUpRight, textColor: '#D32F2F' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: stat.color }}>
            <div style={{ background: 'white', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <stat.icon size={24} style={{ color: stat.textColor }} />
            </div>
            <span style={{ fontSize: '28px', fontWeight: '700', display: 'block', marginBottom: '0.2rem' }}>{stat.value}</span>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748B' }}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '32px' }}>
        <div className="glass-panel">
          <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>Performance Overview</h3>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '13px', fontWeight: '600', color: '#64748B' }}>
              <span style={{ color: '#1976D2', borderBottom: '2px solid #1976D2', paddingBottom: '4px', cursor: 'pointer' }}>Overview</span>
              <span style={{ cursor: 'pointer' }}>Applications</span>
              <span style={{ cursor: 'pointer' }}>Hires</span>
            </div>
          </div>
          <div style={{ position: 'relative', height: '320px', width: '100%' }}>
            <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradientPurple" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9575CD" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#9575CD" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradientBlue" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#4FC3F7" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#4FC3F7" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map(i => <line key={i} x1="0" y1={i * 75} x2="600" y2={i * 75} stroke="#F1F5F9" strokeWidth="1" />)}
              
              <path d="M 50 220 Q 150 200, 250 180 T 450 140 T 550 100" fill="none" stroke="#9575CD" strokeWidth="4" strokeLinecap="round" />
              <path d="M 50 220 Q 150 200, 250 180 T 450 140 T 550 100 V 300 H 50 Z" fill="url(#gradientPurple)" />
              
              <path d="M 50 250 Q 150 230, 250 210 T 450 180 T 550 150" fill="none" stroke="#4FC3F7" strokeWidth="4" strokeLinecap="round" />
              <path d="M 50 250 Q 150 230, 250 210 T 450 180 T 550 150 V 300 H 50 Z" fill="url(#gradientBlue)" />

              {[50, 200, 350, 550].map((x, i) => (
                <g key={i}>
                  <circle cx={x} cy={100 + i*40} r="6" fill="white" stroke="#9575CD" strokeWidth="3" />
                  <circle cx={x} cy={150 + i*30} r="6" fill="white" stroke="#4FC3F7" strokeWidth="3" />
                </g>
              ))}
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 20px', color: '#94A3B8', fontSize: '13px', fontWeight: '500' }}>
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', fontWeight: '700' }}>Recently Joined</h3>
            {students.slice(0, 3).map((s, i) => (
              <div key={i} className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#F8FAFC', padding: '12px', borderRadius: '16px', marginBottom: '12px', border: '1px solid #F1F5F9' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#D4F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: 'rgba(0,0,0,0.5)' }}>
                  {s.firstName[0]}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>{s.firstName} {s.lastName}</div>
                  <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748B' }}>{s.education}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '20px', height: 'calc(100vh - 180px)' }}>
      <div className="glass-panel" style={{ padding: 0, display: 'flex', flexDirection: 'column', background: '#D2B48C' }}>
        <div style={{ padding: '15px 20px', background: '#000', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={20} />
            <span style={{ fontWeight: '600' }}>Notifications</span>
          </div>
          <MoreHorizontal size={20} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
          {[
            { name: 'Tech Nova Solutions Pvt. Ltd.', email: 'technovasolutions@gmail.com', time: 'just now', active: true },
            { name: 'Innovative Tech Ltd', email: 'innovativetech@gmail.com', time: '4:45 PM', date: '20-1-2026' },
            { name: 'Ignitive Techii', email: 'ignitivetechii@gmail.com', time: '3:05 PM', date: '18-1-2026' },
            { name: 'Panda Jenics', email: 'pandaiconic@gmail.com', time: '2:35 PM', date: '15-2-2026' },
            { name: 'Sun Globes', email: 'sunglobes@gmail.com', time: '11:00 AM', date: '12-2-2026' },
          ].map((notif, i) => (
            <div key={i} style={{ 
              background: notif.active ? '#90CAF9' : 'white', 
              padding: '15px', borderRadius: '12px', marginBottom: '15px',
              border: '1px solid rgba(0,0,0,0.1)', position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F0F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '700' }}>{notif.name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{notif.email}</div>
                </div>
                <div style={{ fontSize: '10px', color: '#666', textAlign: 'right' }}>
                  {notif.time}<br/>{notif.date}
                </div>
              </div>
              {!notif.active && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', justifyContent: 'flex-end' }}>
                  <Check size={16} color="green" />
                  <X size={16} color="red" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, display: 'flex', flexDirection: 'column', background: '#D2B48C' }}>
        <div style={{ padding: '15px 20px', background: '#000', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={20} />
            <span style={{ fontWeight: '600' }}>Notification</span>
          </div>
          <MoreHorizontal size={20} />
        </div>
        <div style={{ flex: 1, padding: '20px' }}>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
             <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={28} color="white" />
             </div>
             <div>
               <div style={{ fontSize: '14px', fontWeight: '700' }}>New Organization approval</div>
               <div style={{ fontSize: '16px', fontWeight: '700', color: '#1976D2' }}>Tech Nova Solutions Pvt. Ltd.</div>
             </div>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.1)', marginBottom: '20px' }} />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Mail size={18} /> <span>Contact@technova.com</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Phone size={18} /> <span>+91 9865432731</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Building2 size={18} /> <span>IT Services</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Globe size={18} /> <span>www.technova.com</span>
            </div>
          </div>
          
          <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.1)', marginBottom: '20px' }} />

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '20px' }}>
            <FileText size={24} />
            <span style={{ fontWeight: '700' }}>Document Submitted</span>
          </div>
          
          <div style={{ paddingLeft: '34px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '40px' }}>
            <div style={{ fontSize: '14px', fontWeight: '500' }}>Company Registration Certificate</div>
            <div style={{ fontSize: '14px', fontWeight: '500' }}>GST Certificate</div>
          </div>

          <div style={{ display: 'flex', gap: '15px' }}>
            <button style={{ flex: 1, background: '#4CAF50', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '700' }}>
              <Check size={18} /> Accept Organization
            </button>
            <button style={{ flex: 1, background: '#F44336', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '700' }}>
              <X size={18} /> Reject Organization
            </button>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px', fontSize: '12px', color: '#666' }}>
            <span>20-9-2026</span>
            <span>4:50 PM</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="glass-panel" style={{ padding: 0 }}>
        <div style={{ padding: '12px 20px', background: '#F5F5F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <Building2 size={18} />
             <span style={{ fontWeight: '700' }}>New Organization Approval Request Message</span>
          </div>
          <MoreHorizontal size={20} />
        </div>
        <div style={{ padding: '20px' }}>
          <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#333' }}>
            An Organization has submitted a request for approval. Please review the details and take necessary action.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: '700', fontSize: '16px' }}>Tech Nova Solutions Pvt. Ltd.</span>
              <Globe size={16} color="#90CAF9" />
            </div>
            <span style={{ padding: '4px 12px', background: '#F5F5F5', borderRadius: '4px', fontSize: '11px', border: '1px solid #ddd' }}>Pending Approval</span>
          </div>
          <div style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
             Organization Name : Tech Nova Solutions <br/>
             Submitted on : 30 December 2025 | 10:15 AM
          </div>
          <div style={{ display: 'flex', gap: '15px' }}>
             <button style={{ background: '#4CAF50', color: 'white', border: 'none', padding: '8px 24px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
               <Check size={18} /> Accept Request
             </button>
             <button style={{ background: '#F44336', color: 'white', border: 'none', padding: '8px 24px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
               <X size={18} /> Reject Request
             </button>
             <button style={{ background: '#90CAF9', color: 'white', border: 'none', padding: '8px 24px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', marginLeft: 'auto' }}>
               <Eye size={18} /> View Details
             </button>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0 }}>
        <div style={{ padding: '12px 20px', background: '#F5F5F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <Check size={18} color="green" />
             <span style={{ fontWeight: '700' }}>Organization Approved Successfully</span>
          </div>
          <MoreHorizontal size={20} />
        </div>
        <div style={{ padding: '20px' }}>
           <p style={{ margin: '0 0 20px 0', fontSize: '14px' }}>
             The Organization "Tech Nova Solutions Pvt.Ltd." has been approved and can now post internships on InternshipHub.
           </p>
           <div style={{ display: 'flex', justifyContent: 'center' }}>
             <span style={{ padding: '4px 20px', border: '1px solid #ddd', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
               <Check size={14} color="green" /> Approved
             </span>
           </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0 }}>
        <div style={{ padding: '12px 20px', background: '#F5F5F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             <X size={18} color="red" />
             <span style={{ fontWeight: '700' }}>Organization Request Rejected</span>
          </div>
          <MoreHorizontal size={20} />
        </div>
        <div style={{ padding: '20px' }}>
           <p style={{ margin: '0 0 20px 0', fontSize: '14px' }}>
             The Organization "Techno innovate world Pvt.Ltd." request has been rejected. Because of the incomplete registration details.
           </p>
           <div style={{ display: 'flex', justifyContent: 'center' }}>
             <span style={{ padding: '4px 20px', border: '1px solid #ddd', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
               <X size={14} color="red" /> Rejected
             </span>
           </div>
        </div>
      </div>
    </div>
  );

  const renderManageStudents = () => (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '24px', marginBottom: '32px', alignItems: 'center' }}>
        <div className="search-container" style={{ flex: 1 }}>
          <input type="text" placeholder="Search by name..." style={{ width: '100%', background: '#F1F5F9', color: '#1E293B', border: '1px solid #E2E8F0' }} />
          <SearchIcon size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        </div>
        <select style={{ padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F1F5F9', fontWeight: '600', outline: 'none' }}>
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <div className="search-container" style={{ flex: 1 }}>
          <input type="text" placeholder="Enter ID..." style={{ width: '100%', background: '#F1F5F9', color: '#1E293B', border: '1px solid #E2E8F0' }} />
          <SearchIcon size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {[
          { label: 'Total', value: '120', color: '#E0F2FE', textColor: '#0369A1' },
          { label: 'Active', value: '95', color: '#DCFCE7', textColor: '#15803D' },
          { label: 'Inactive', value: '25', color: '#FEF9C3', textColor: '#A16207' },
          { label: 'Pending', value: '04', color: '#FEE2E2', textColor: '#B91C1C' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: stat.color, border: 'none' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: stat.textColor, marginBottom: '0.5rem', opacity: 0.8 }}>{stat.label.toUpperCase()}</div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: stat.textColor }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, i) => (
              <tr key={i}>
                <td style={{ fontWeight: '700', color: '#64748B' }}>#{student._id.slice(-4)}</td>
                <td style={{ fontWeight: '600' }}>{student.firstName} {student.lastName}</td>
                <td>
                  <span className="status-badge" style={{ background: '#DCFCE7', color: '#15803D' }}>
                    {student.status || 'Active'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ padding: '8px', borderRadius: '8px', background: '#F1F5F9', cursor: 'pointer' }}><Edit2 size={18} color="#6366F1" /></div>
                    <div style={{ padding: '8px', borderRadius: '8px', background: '#F1F5F9', cursor: 'pointer' }}><Trash2 size={18} color="#EF4444" /></div>
                    <button className="btn-premium" style={{ padding: '0.4rem 0.8rem', fontSize: '12px' }}>
                      <Eye size={14} /> View
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderManageIndustries = () => (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '24px', marginBottom: '32px', alignItems: 'center' }}>
        <div className="search-container" style={{ width: '300px' }}>
          <input type="text" placeholder="Industry name..." style={{ width: '100%', background: '#F1F5F9', color: '#1E293B', border: '1px solid #E2E8F0' }} />
          <SearchIcon size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        </div>
        <select style={{ padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F1F5F9', fontWeight: '600', outline: 'none' }}>
          <option>All Status</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
        {[
          { label: 'Total', value: '30', color: '#E0F2FE', textColor: '#0369A1' },
          { label: 'Active', value: '20', color: '#DCFCE7', textColor: '#15803D' },
          { label: 'Inactive', value: '10', color: '#FEE2E2', textColor: '#B91C1C' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ width: '220px', background: stat.color, border: 'none' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: stat.textColor, marginBottom: '0.5rem', opacity: 0.8 }}>{stat.label.toUpperCase()}</div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: stat.textColor }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>INDUSTRY NAME</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {industries.map((ind, i) => (
              <tr key={i}>
                <td style={{ fontWeight: '700', color: '#64748B' }}>#{ind._id.slice(-4)}</td>
                <td style={{ fontWeight: '600' }}>{ind.companyName}</td>
                <td style={{ fontWeight: '500' }}>{ind.status}</td>
                <td>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <Edit2 size={18} style={{ color: '#6366F1', cursor: 'pointer' }} />
                    <Trash2 size={18} style={{ color: '#EF4444', cursor: 'pointer' }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderInternshipListing = () => (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '24px', marginBottom: '32px', alignItems: 'center' }}>
        <div className="search-container" style={{ flex: 1 }}>
          <input type="text" placeholder="Search industry..." style={{ width: '100%', background: '#F1F5F9', color: '#1E293B', border: '1px solid #E2E8F0' }} />
          <SearchIcon size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        </div>
        <select style={{ padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F1F5F9', fontWeight: '600', outline: 'none' }}>
          <option>All Status</option>
        </select>
        <select style={{ padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F1F5F9', fontWeight: '600', outline: 'none' }}>
          <option>Position</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {[
          { label: 'Total', value: '30', color: '#E0F2FE', textColor: '#0369A1' },
          { label: 'Open', value: '20', color: '#DCFCE7', textColor: '#15803D' },
          { label: 'Filled', value: '06', color: '#FEF9C3', textColor: '#A16207' },
          { label: 'Closed', value: '02', color: '#FEE2E2', textColor: '#B91C1C' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: stat.color, border: 'none' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: stat.textColor, marginBottom: '0.5rem', opacity: 0.8 }}>{stat.label.toUpperCase()}</div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: stat.textColor }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>POSITION</th>
              <th>INDUSTRY</th>
              <th>APPROVAL</th>
            </tr>
          </thead>
          <tbody>
            {internships.map((intern, i) => (
              <tr key={i}>
                <td style={{ fontWeight: '700', color: '#64748B' }}>#{intern._id.slice(-4)}</td>
                <td style={{ fontWeight: '600' }}>{intern.title}</td>
                <td style={{ fontWeight: '500' }}>{intern.company}</td>
                <td>
                  <span className="status-badge" style={{ background: '#DCFCE7', color: '#15803D', minWidth: '100px', textAlign: 'center', display: 'inline-block' }}>
                    {intern.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderReportedContent = () => (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '24px', marginBottom: '32px', alignItems: 'center' }}>
        <select style={{ padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', background: '#F1F5F9', fontWeight: '600', outline: 'none' }}>
          <option>Reported Status</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {[
          { label: 'Total Reports', value: '09', color: '#E0F2FE', textColor: '#0369A1' },
          { label: 'Pending', value: '02', color: '#DCFCE7', textColor: '#15803D' },
          { label: 'Reviewed', value: '07', color: '#FEE2E2', textColor: '#B91C1C' },
          { label: 'Resolved', value: '04', color: '#FEF9C3', textColor: '#A16207' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: stat.color, border: 'none' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: stat.textColor, marginBottom: '0.5rem', opacity: 0.8 }}>{stat.label.toUpperCase()}</div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: stat.textColor }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>USER</th>
              <th>CONTENT</th>
              <th>REPORTED BY</th>
              <th>REASON</th>
              <th>DATE</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report, i) => (
              <tr key={i}>
                <td style={{ fontWeight: '700' }}>@{report.user}</td>
                <td style={{ fontWeight: '500' }}>Reported Item</td>
                <td>System</td>
                <td>{report.reason}</td>
                <td>{report.date}</td>
                <td>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button style={{ background: '#E2E8F0', color: '#475569', border: 'none', borderRadius: '8px', padding: '0.4rem 0.8rem', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>
                      {report.status.toUpperCase()}
                    </button>
                    <Trash2 size={18} style={{ color: '#EF4444', cursor: 'pointer' }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderReportAnalysis = () => {
    const handleExportPDF = async () => {
      if (!reportRef.current) return;
      
      const exportBtn = reportRef.current.querySelector('.export-btn-container') as HTMLElement;
      if (exportBtn) exportBtn.style.opacity = '0';

      const canvas = await html2canvas(reportRef.current, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      if (exportBtn) exportBtn.style.opacity = '1';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pdfWidth - 20;
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
      
      pdf.setFontSize(20);
      pdf.setTextColor(15, 23, 42); // #0f172a
      pdf.text('Administrative Analytics Report', 10, 15);
      
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()} | InternshipHub Admin`, 10, 22);
      
      pdf.setDrawColor(226, 232, 240);
      pdf.line(10, 25, pdfWidth - 10, 25);

      pdf.addImage(imgData, 'PNG', 10, 30, imgWidth, Math.min(imgHeight, pdfHeight - 40));
      
      pdf.save('Admin_Analytics_Report.pdf');
    };

    return (
      <div className="animate-fade-in" ref={reportRef}>
        <div className="export-btn-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '800' }}>Report Analysis</h2>
          <button 
            onClick={handleExportPDF}
            className="btn-premium" 
            style={{ padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <FileText size={18} /> Export Report
          </button>
        </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {[
          { label: 'Registered', value: '120', trend: '2.5%', color: '#DCFCE7', icon: GraduationCap, textColor: '#15803D' },
          { label: 'Organizations', value: '30', trend: '1.0%', color: '#FCE7F3', icon: Building2, textColor: '#BE185D' },
          { label: 'Internships', value: '20', trend: '4.2%', color: '#FEF9C3', icon: ClipboardList, textColor: '#A16207' },
          { label: 'Submissions', value: '15', trend: '5.8%', color: '#EDE9FE', icon: ClipboardList, textColor: '#6D28D9' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: stat.color, border: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <stat.icon size={20} color={stat.textColor} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '700', color: stat.textColor }}>
                <ArrowUpRight size={14} /> {stat.trend}
              </div>
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: stat.textColor }}>{stat.value}</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: stat.textColor, opacity: 0.7 }}>{stat.label.toUpperCase()}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px' }}>
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 24px 0', fontSize: '1.1rem', fontWeight: '700' }}>Applications by Course</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
            {['BCA', 'BSc CS', 'B.Tech', 'MBA', 'B.Com'].map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: ['#90CAF9', '#4CAF50', '#FFCDD2', '#7E57C2', '#F44336'][i] }}></div>
                <span style={{ fontSize: '12px', fontWeight: '600' }}>{c}</span>
              </div>
            ))}
          </div>
          <div style={{ width: '220px', height: '220px', margin: '0 auto', position: 'relative' }}>
            <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" strokeWidth="20" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#90CAF9" strokeWidth="20" strokeDasharray="60 191" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#4CAF50" strokeWidth="20" strokeDasharray="50 201" strokeDashoffset="-60" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#FFCDD2" strokeWidth="20" strokeDasharray="40 211" strokeDashoffset="-110" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#7E57C2" strokeWidth="20" strokeDasharray="30 221" strokeDashoffset="-150" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#F44336" strokeWidth="20" strokeDasharray="71 180" strokeDashoffset="-180" />
            </svg>
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 24px 0', fontSize: '1.1rem', fontWeight: '700' }}>Top Companies</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', height: '220px', gap: '20px', padding: '0 10px' }}>
            {[100, 80, 65, 45].map((h, i) => (
              <div key={i} style={{ flex: 1, position: 'relative' }}>
                <div style={{ height: `${h}%`, background: 'linear-gradient(to top, #90CAF9, #42A5F5)', borderRadius: '8px 8px 0 0', transition: 'var(--transition)' }}></div>
                <div style={{ marginTop: '12px', fontSize: '10px', fontWeight: '700', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {['Google', 'Meta', 'Amazon', 'Apple'][i]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <h3 style={{ margin: '0 0 24px 0', fontSize: '1.1rem', fontWeight: '700' }}>Monthly Trends</h3>
        <div style={{ height: '300px', width: '100%', padding: '0 10px' }}>
          <svg width="100%" height="100%" viewBox="0 0 600 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M 0 150 L 150 120 L 300 80 L 450 60 L 600 40 V 200 H 0 Z" fill="url(#lineGradient)" />
            <path d="M 0 150 L 150 120 L 300 80 L 450 60 L 600 40" fill="none" stroke="#6366F1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {[0, 150, 300, 450, 600].map((x, i) => <circle key={i} cx={x} cy={150 - i*25} r="5" fill="white" stroke="#6366F1" strokeWidth="3" />)}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '12px', fontWeight: '600', color: '#94A3B8' }}>
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span>
          </div>
        </div>
      </div>

      <div className="table-container" style={{ marginBottom: '32px' }}>
        <table>
          <thead>
            <tr>
              <th>INTERNSHIP</th>
              <th>COMPANY</th>
              <th>COURSE</th>
              <th>APPLICATIONS</th>
            </tr>
          </thead>
          <tbody>
            {[
              { name: 'Software Developer', company: 'Future Soft', course: 'BCA', count: '120' },
              { name: 'Data Analyst', company: 'Nexa Tech', course: 'BSc CS', count: '95' },
              { name: 'Marketing Intern', company: 'Marketify', course: 'MBA', count: '60' },
            ].map((row, i) => (
              <tr key={i}>
                <td style={{ fontWeight: '700' }}>{row.name}</td>
                <td style={{ fontWeight: '600' }}>{row.company}</td>
                <td style={{ fontWeight: '500' }}>{row.course}</td>
                <td style={{ fontWeight: '800', color: '#1976D2' }}>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button onClick={() => setActiveTab('Dashboard')} className="btn-premium">
        <ArrowLeft size={18} /> Go Back to Dashboard
      </button>
    </div>
    );
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'Manage Students': return renderManageStudents();
      case 'Manage Industries': return renderManageIndustries();
      case 'Internship Listing': return renderInternshipListing();
      case 'Reported Content': return renderReportedContent();
      case 'Report Analysis': return renderReportAnalysis();
      case 'Notifications': return renderNotifications();
      case 'Messages': return renderMessages();
      default: return renderDashboard();
    }
  };

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', letterSpacing: '-1px' }}>InternshipHub</h1>
          <span style={{ fontSize: '16px', fontWeight: '600', opacity: 0.8 }}>Admin Workspace</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div className="search-container">
            <input type="text" placeholder="Search insights..." />
            <SearchIcon size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.6)' }} />
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Bell 
              size={22} 
              style={{ cursor: 'pointer', opacity: activeTab === 'Notifications' ? 1 : 0.8 }} 
              onClick={() => setActiveTab('Notifications')}
            />
            <MessageSquare 
              size={22} 
              style={{ cursor: 'pointer', opacity: activeTab === 'Messages' ? 1 : 0.8 }} 
              onClick={() => setActiveTab('Messages')}
            />
            <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.3)' }}>
              <User size={22} />
            </div>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <aside className="sidebar">
          <nav style={{ flex: 1 }}>
            {[
              { icon: LayoutDashboard, label: 'Dashboard' },
              { icon: Users, label: 'Manage Students' },
              { icon: Briefcase, label: 'Manage Industries' },
              { icon: ClipboardList, label: 'Internship Listing' },
              { icon: Flag, label: 'Reported Content' },
              { icon: BarChart2, label: 'Report Analysis' },
              { icon: LogOut, label: 'Log Out', marginTop: 'auto', color: '#EF4444' },
            ].map((item, i) => (
              <div 
                key={i} 
                onClick={() => {
                  if (item.label === 'Log Out') {
                    localStorage.removeItem('currentUser');
                    navigate('/');
                  } else {
                    setActiveTab(item.label);
                  }
                }} 
                className={`nav-item ${activeTab === item.label ? 'active' : ''}`}
                style={{ marginTop: item.marginTop || '0.2rem', color: item.color }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </div>
            ))}
          </nav>
        </aside>

        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {renderContent()}
        </main>
      </div>

      <footer style={{ background: 'white', padding: '1rem', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#94A3B8', borderTop: '1px solid #F1F5F9' }}>
        &copy; 2026 <span style={{ color: 'var(--secondary-blue)' }}>InternshipHub</span> | Advanced Administrative Control Panel
      </footer>
    </div>
  );
};

export default AdminDashboard;
