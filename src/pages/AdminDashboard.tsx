import React, { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import type { DashboardStats, Industry, Student } from '../types';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const { getDashboardStats, getAllIndustries, getAllStudents, loading, error } = useDatabase();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardStats, allIndustries, allStudents] = await Promise.all([
          getDashboardStats(),
          getAllIndustries(),
          getAllStudents()
        ]);
        
        setStats(dashboardStats);
        setIndustries(allIndustries);
        setStudents(allStudents);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p>{stats?.totalUsers || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Active Users</h3>
          <p>{stats?.activeUsers || 0}</p>
        </div>
        <div className="stat-card">
          <h3>New Users This Month</h3>
          <p>{stats?.newUsersThisMonth || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Industries</h3>
          <p>{stats?.totalIndustries || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Students</h3>
          <p>{stats?.totalStudents || 0}</p>
        </div>
      </div>

      {/* Industries Table */}
      <div className="data-section">
        <h2>Industries</h2>
        <table>
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Industry Type</th>
              <th>Email</th>
              <th>Contact Person</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {industries.map((industry) => (
              <tr key={industry._id?.toString()}>
                <td>{industry.companyName}</td>
                <td>{industry.industryType}</td>
                <td>{industry.email}</td>
                <td>{industry.contactPerson}</td>
                <td>{industry.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Students Table */}
      <div className="data-section">
        <h2>Students</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Education</th>
              <th>Skills</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student._id?.toString()}>
                <td>{student.firstName} {student.lastName}</td>
                <td>{student.email}</td>
                <td>{student.education}</td>
                <td>{student.skills.join(', ')}</td>
                <td>{student.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

          </div>
  );
};

export default AdminDashboard;
