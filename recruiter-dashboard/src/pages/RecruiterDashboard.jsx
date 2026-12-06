
import { useState } from 'react';
import {
  BriefcaseBusiness,
  Users,
  UserCheck,
  CalendarCheck,
  ArrowUpRight,
  MoreHorizontal,
  MapPin,
  Clock,
  Plus,
  Eye
} from 'lucide-react';

export default function RecruiterDashboard({
  jobs = [],
  onPostJob,
  onViewApplicants
}) {
  const [applicants] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recruiterApplicants')) || [];
    } catch {
      return [];
    }
  });

  const activeJobs = jobs.filter(job => job.status === 'Active').length;
  const totalApplicants = applicants.length;

  const shortlisted = applicants.filter(
    person => person.status === 'Shortlisted'
  ).length;

  const interviews = applicants.filter(
    person => person.status === 'Interview Scheduled'
  ).length;

  const stats = [
    {
      title: 'Active Job Posts',
      value: activeJobs,
      icon: BriefcaseBusiness,
      color: 'blue'
    },
    {
      title: 'Total Applicants',
      value: totalApplicants,
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Shortlisted',
      value: shortlisted,
      icon: UserCheck,
      color: 'green'
    },
    {
      title: 'Interviews Scheduled',
      value: interviews,
      icon: CalendarCheck,
      color: 'orange'
    }
  ];

  const statusGroups = [
    { name: 'Under Review', count: applicants.filter(a => a.status === 'Under Review').length },
    { name: 'Shortlisted', count: shortlisted },
    { name: 'Rejected', count: applicants.filter(a => a.status === 'Rejected').length },
    { name: 'Other', count: applicants.filter(a => !['Under Review', 'Shortlisted', 'Rejected', 'Interview Scheduled'].includes(a.status)).length }
  ];

  const recentApplicants = [...applicants].reverse().slice(0, 4);
  const recentJobs = jobs.slice(0, 4);

  const getInitials = (name = 'Candidate') =>
    name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <div>
          <span className="welcome-tag">OVERVIEW</span>
          <h2>Good morning, Admin! 👋</h2>
          <p>Here's what's happening with your recruitment today.</p>
        </div>

        <button className="primary-btn" onClick={onPostJob}>
          <Plus size={18} />
          Post New Job
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
                <button className="more-btn">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="stat-title">{stat.title}</p>

              <div className="stat-bottom">
                <h3>{stat.value}</h3>
              </div>

              <small>Current recruitment data</small>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="content-card jobs-card">
          <div className="card-heading">
            <div>
              <h3>Recent Job Posts</h3>
              <p>Monitor your latest job openings</p>
            </div>
            <button className="text-btn" onClick={() => onViewApplicants && onViewApplicants('jobs')}>
              View All <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="table-wrapper">
            <table className="recruiter-table">
              <thead>
                <tr>
                  <th>JOB TITLE</th>
                  <th>LOCATION</th>
                  <th>APPLICANTS</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.title}</strong>
                      <span>{job.department} · {job.type}</span>
                    </td>
                    <td>
                      <span className="location-cell">
                        <MapPin size={14} />{job.location}
                      </span>
                    </td>
                    <td><strong>{job.applicants || 0}</strong></td>
                    <td>
                      <span className={`job-status ${job.status.toLowerCase()}`}>
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {recentJobs.length === 0 && (
                  <tr>
                    <td colSpan="4">No job postings available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="content-card activity-card">
          <div className="card-heading">
            <div>
              <h3>Applicant Overview</h3>
              <p>Current application statuses</p>
            </div>
            <MoreHorizontal size={20} />
          </div>

          <div className="activity-total">
            <h2>{totalApplicants}</h2>
            <span>Total Candidates</span>
          </div>

          <div className="activity-chart">
            {statusGroups.map((group, index) => {
              const percentage = totalApplicants
                ? (group.count / totalApplicants) * 100
                : 0;

              return (
                <div className="chart-column" key={group.name}>
                  <div
                    className="chart-bar"
                    title={`${group.name}: ${group.count}`}
                    style={{
                      height: `${Math.max(percentage, 3)}%`
                    }}
                  />
                  <span>{group.name === 'Under Review' ? 'Review' : group.name}</span>
                </div>
              );
            })}
          </div>

          <div className="chart-legend">
            <span></span> Candidate Status
          </div>
        </section>
      </div>

      <section className="content-card applicants-card">
        <div className="card-heading">
          <div>
            <h3>Recent Applicants</h3>
            <p>Latest candidates who applied to your jobs</p>
          </div>
          <button className="text-btn" onClick={() => onViewApplicants && onViewApplicants('applicants')}>
            View All <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="applicant-list">
          {recentApplicants.map((person, index) => {
            const name = person.name || 'Candidate';
            const role = person.role || person.jobTitle || person.position || 'Job Applicant';

            return (
              <div className="applicant-row" key={person.id || person.email || index}>
                <div className="applicant-avatar">{getInitials(name)}</div>

                <div className="applicant-info">
                  <strong>{name}</strong>
                  <span>{role}</span>
                </div>

                <div className="applicant-date">
                  <Clock size={14} />
                  {person.date || person.appliedAt || 'Recently'}
                </div>

                <div className="applicant-score">
                  <span>{person.score || person.matchScore || '—'}</span>
                  <small>Match score</small>
                </div>

                <button className="view-applicant-btn" onClick={() => onViewApplicants && onViewApplicants('applicants')}>
                  <Eye size={16} />
                  View
                </button>
              </div>
            );
          })}

          {recentApplicants.length === 0 && (
            <div className="empty-jobs">
              <Users size={32} />
              <h3>No applicants yet</h3>
              <p>Candidate applications will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
