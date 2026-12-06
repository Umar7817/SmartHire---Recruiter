
import { useState } from 'react';
import {
  Search,
  Plus,
  MoreVertical,
  BriefcaseBusiness,
  MapPin,
  Clock,
  Users,
  Pencil,
  Trash2,
  Pause,
  Play
} from 'lucide-react';

export default function ManageJobs({
  jobs,
  onPostJob,
  onEditJob,
  onToggleJobStatus,
  onDeleteJob
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [menuId, setMenuId] = useState(null);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      (job.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (job.department || '').toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || job.status === filter;

    return matchesSearch && matchesFilter;
  });

  const deleteJob = (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      onDeleteJob(id);
    }
    setMenuId(null);
  };

  const toggleStatus = (job) => {
    onToggleJobStatus(job);
    setMenuId(null);
  };

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h2>Manage Job Openings</h2>
          <p>Track, manage and organize all your job postings.</p>
        </div>

        <button className="primary-btn" onClick={onPostJob}>
          <Plus size={18} />
          Post New Job
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon teal">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <span>Total Jobs</span>
            <h3>{jobs.length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Play size={21} />
          </div>
          <div>
            <span>Active Jobs</span>
            <h3>{jobs.filter(j => j.status === 'Active').length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Pause size={21} />
          </div>
          <div>
            <span>Paused Jobs</span>
            <h3>{jobs.filter(j => j.status === 'Paused').length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Applicants</span>
            <h3>{jobs.reduce((sum, job) => sum + (job.applicants || 0), 0)}</h3>
          </div>
        </div>
      </div>

      <div className="content-card jobs-management-card">
        <div className="jobs-toolbar">
          <div>
            <h3>All Job Postings</h3>
            <p>Manage your company's opportunities</p>
          </div>

          <div className="jobs-controls">
            <div className="header-search jobs-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="jobs-filter"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="jobs-list">
          {filteredJobs.map((job) => (
            <div className="job-management-row" key={job.id}>
              <div className="job-main-info">
                <div className="job-company-icon">
                  <BriefcaseBusiness size={21} />
                </div>

                <div>
                  <h4>{job.title}</h4>
                  <span>{job.department}</span>
                  <div className="job-meta">
                    <span><MapPin size={14} /> {job.location}</span>
                    <span><Clock size={14} /> {job.type}</span>
                  </div>
                </div>
              </div>

              <div className="job-applicant-count">
                <strong>{job.applicants || 0}</strong>
                <span>Applicants</span>
              </div>

              <div className="job-posted-date">
                <span>Posted</span>
                <strong>{job.posted || 'Recently'}</strong>
              </div>

              <div>
                <span className={`status-chip ${(job.status || 'Active').toLowerCase()}`}>
                  {job.status || 'Active'}
                </span>
              </div>

              <div className="job-actions">
                <button
                  className="icon-action-btn"
                  title={job.status === 'Active' ? 'Pause job' : 'Activate job'}
                  onClick={() => toggleStatus(job)}
                >
                  {job.status === 'Active' ? <Pause size={17} /> : <Play size={17} />}
                </button>

                <button
                  className="icon-action-btn"
                  title="Edit job"
                  onClick={() => {
                    setMenuId(null);
                    onEditJob(job);
                  }}
                >
                  <Pencil size={17} />
                </button>

                <button
                  className="icon-action-btn danger"
                  title="Delete job"
                  onClick={() => deleteJob(job.id)}
                >
                  <Trash2 size={17} />
                </button>

                <button
                  className="icon-action-btn"
                  onClick={() => setMenuId(menuId === job.id ? null : job.id)}
                >
                  <MoreVertical size={17} />
                </button>

                {menuId === job.id && (
                  <div className="job-dropdown">
                    <button onClick={() => toggleStatus(job)}>
                      {job.status === 'Active' ? 'Pause Job' : 'Activate Job'}
                    </button>
                    <button onClick={() => deleteJob(job.id)}>
                      Delete Job
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {filteredJobs.length === 0 && (
            <div className="empty-jobs">
              <BriefcaseBusiness size={32} />
              <h3>No jobs found</h3>
              <p>Try changing your search or filter.</p>
            </div>
          )}
        </div>

        <div className="jobs-footer">
          Showing {filteredJobs.length} of {jobs.length} jobs
        </div>
      </div>
    </div>
  );
}
