
import { useState, useEffect } from 'react';
import {
  Search,
  Users,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  MapPin,
  FileText
} from 'lucide-react';

import { supabase } from '../lib/supabase';

export default function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          applied_at,
          student_id,
          job_id,
          student:profiles!applications_student_id_fkey (
  full_name,
  email,
  phone,
  course,
  branch,
  academic_year,
  qualification,
  experience,
  skills,
  resume_url
),
          job:jobs!applications_job_id_fkey (
            title
          )
        `)
        .order('applied_at', { ascending: false });

      if (error) throw error;

      const formattedApplicants = (data || []).map((application) => {
        const student = application.student || {};
        const name = student.full_name || 'Student';

        const initials = name
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
          .toUpperCase();

        return {
          id: application.id,
          name,
          email: student.email || 'Email not available',
          position: application.job?.title || 'Job position',
          phone: student.phone || 'Not provided',
course: student.course || 'Not provided',
branch: student.branch || 'Not provided',
year: student.academic_year || 'Not provided',
experience: student.experience || 'Not specified',
qualification: student.qualification || 'Not specified',
skills: student.skills || 'Not specified',
resume_url: student.resume_url || null,
          score: null,
          status: application.status,
          applied: application.applied_at
            ? new Date(application.applied_at).toLocaleDateString('en-IN')
            : 'Not available',
          initials: initials || 'S'
        };
      });

      setApplicants(formattedApplicants);
    } catch (error) {
      console.error('Applicants loading error:', error);
      alert(error.message || 'Unable to load applicants.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setApplicants((current) =>
        current.map((applicant) =>
          applicant.id === id
            ? { ...applicant, status }
            : applicant
        )
      );

      setSelectedApplicant((current) =>
        current && current.id === id
          ? { ...current, status }
          : current
      );
    } catch (error) {
      console.error('Status update error:', error);
      alert(error.message || 'Unable to update application status.');
    }
  };

  // Securely generate a temporary URL and open the resume.
  const viewResume = async (applicant) => {
    if (!applicant.resume_url) {
      alert('No resume available yet.');
      return;
    }

    const newTab = window.open('about:blank', '_blank');

    if (!newTab) {
      alert('Please allow pop-ups to view the resume.');
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from('student-resumes')
        .createSignedUrl(applicant.resume_url, 60);

      if (error) throw error;

      newTab.location.href = data.signedUrl;
    } catch (error) {
      newTab.close();
      console.error('Resume view error:', error);
      alert(error.message || 'Unable to open resume.');
    }
  };

  // Generate a temporary download URL.
  const downloadResume = async (applicant) => {
    if (!applicant.resume_url) {
      alert('No resume available yet.');
      return;
    }

    const newTab = window.open('about:blank', '_blank');

    if (!newTab) {
      alert('Please allow pop-ups to download the resume.');
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from('student-resumes')
        .createSignedUrl(
          applicant.resume_url,
          60,
          { download: 'Candidate-Resume.pdf' }
        );

      if (error) throw error;

      newTab.location.href = data.signedUrl;
    } catch (error) {
      newTab.close();
      console.error('Resume download error:', error);
      alert(error.message || 'Unable to download resume.');
    }
  };

  const filteredApplicants = applicants.filter((applicant) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      applicant.name.toLowerCase().includes(searchText) ||
      applicant.position.toLowerCase().includes(searchText) ||
      applicant.email.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === 'All' || applicant.status === filter;

    return matchesSearch && matchesFilter;
  });

  const counts = {
    total: applicants.length,
    shortlisted: applicants.filter(
      (a) => a.status === 'Shortlisted'
    ).length,
    review: applicants.filter(
      (a) => a.status === 'Under Review'
    ).length,
    rejected: applicants.filter(
      (a) => a.status === 'Rejected'
    ).length
  };

  return (
    <div className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h2>Applicants Management</h2>
          <p>Review candidates and manage your recruitment pipeline.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Applicants</span>
            <h3>{counts.total}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Shortlisted</span>
            <h3>{counts.shortlisted}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Under Review</span>
            <h3>{counts.review}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <h3>{counts.rejected}</h3>
          </div>
        </div>
      </div>

      <div className="content-card applicants-card">
        <div className="applicants-toolbar">
          <div>
            <h3>All Candidates</h3>
            <p>Review applications and update candidate status.</p>
          </div>

          <div className="applicants-controls">
            <div className="header-search applicants-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search candidates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="jobs-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Under Review">Under Review</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="applicants-list">
          {loading ? (
            <div className="empty-jobs">
              <Users size={32} />
              <h3>Loading applicants...</h3>
              <p>Please wait while we fetch applications.</p>
            </div>
          ) : (
            <>
              {filteredApplicants.map((applicant) => (
                <div
                  className="applicant-management-row"
                  key={applicant.id}
                >
                  <div className="applicant-person">
                    <div className="applicant-avatar">
                      {applicant.initials}
                    </div>

                    <div>
                      <h4>{applicant.name}</h4>
                      <span className="applicant-email">
                        <Mail size={13} />
                        {applicant.email}
                      </span>
                    </div>
                  </div>

                  <div className="applicant-position">
                    <strong>{applicant.position}</strong>
                    <span>{applicant.experience} experience</span>
                  </div>

                  <div className="applicant-score">
                    <strong>—</strong>
                    <span>Profile Match</span>
                  </div>

                  <div>
                    <span
                      className={`status-chip ${
                        applicant.status === 'Shortlisted'
                          ? 'active'
                          : applicant.status === 'Rejected'
                            ? 'rejected'
                            : 'review'
                      }`}
                    >
                      {applicant.status}
                    </span>
                  </div>

                  <div className="applicant-actions">
                    <button
                      className="icon-action-btn"
                      title="View profile"
                      onClick={() => setSelectedApplicant(applicant)}
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      className="icon-action-btn"
                      title="Shortlist"
                      onClick={() =>
                        updateStatus(applicant.id, 'Shortlisted')
                      }
                    >
                      <CheckCircle size={17} />
                    </button>

                    <button
                      className="icon-action-btn danger"
                      title="Reject"
                      onClick={() =>
                        updateStatus(applicant.id, 'Rejected')
                      }
                    >
                      <XCircle size={17} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredApplicants.length === 0 && (
                <div className="empty-jobs">
                  <Users size={32} />
                  <h3>No applicants found</h3>
                  <p>
                    {applicants.length === 0
                      ? 'Applications from students will appear here.'
                      : 'Try changing your search or filter.'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="jobs-footer">
          Showing {filteredApplicants.length} of {applicants.length} applicants
        </div>
      </div>

      {selectedApplicant && (
        <div
          className="applicant-modal-overlay"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="applicant-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="applicant-modal-header">
              <h3>Candidate Profile</h3>
              <button onClick={() => setSelectedApplicant(null)}>
                ✕
              </button>
            </div>

            <div className="modal-candidate-info">
              <div className="applicant-avatar large">
                {selectedApplicant.initials}
              </div>

              <div>
                <h3>{selectedApplicant.name}</h3>
                <p>{selectedApplicant.position}</p>
              </div>
            </div>

            <div className="candidate-resume-section">
              <div className="resume-section-heading">
                <FileText size={20} />
                <div>
                  <h4>Candidate Resume</h4>
                  <p>
                    {selectedApplicant.resume_url
                      ? 'Resume available'
                      : 'No resume uploaded yet'}
                  </p>
                </div>
              </div>

              {selectedApplicant.resume_url && (
                <div className="resume-action-buttons">
                  <button
                    className="icon-action-btn"
                    onClick={() => viewResume(selectedApplicant)}
                  >
                    <Eye size={16} />
                    View Resume
                  </button>

                  <button
                    className="icon-action-btn"
                    onClick={() => downloadResume(selectedApplicant)}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>
              )}
            </div>

            <div className="candidate-details">
              <div className="candidate-details">
                
 
<div className="candidate-details">
  <p>
    <Mail size={16} />
    {selectedApplicant.email}
  </p>

  <p>
    <strong>Phone:</strong>
    {selectedApplicant.phone}
  </p>

  <p>
    <strong>Course:</strong>
    {selectedApplicant.course}
  </p>

  <p>
    <strong>Branch:</strong>
    {selectedApplicant.branch}
  </p>

  <p>
    <strong>Academic Year:</strong>
    {selectedApplicant.year}
  </p>

  <p>
    <strong>Qualification:</strong>
    {selectedApplicant.qualification}
  </p>

  <p>
    <MapPin size={16} />
    {selectedApplicant.experience} experience
  </p>

  <p>
    <strong>Skills:</strong>
    {selectedApplicant.skills}
  </p>

  <p>
    <strong>Applied:</strong>
    {selectedApplicant.applied}
  </p>

  <p>
    <strong>Status:</strong>
    {selectedApplicant.status}
  </p>
</div>

</div>
            </div>

            <div className="modal-actions">
              <button
                className="back-btn"
                onClick={() => {
                  updateStatus(selectedApplicant.id, 'Rejected');
                  setSelectedApplicant(null);
                }}
              >
                Reject
              </button>

              <button
                className="primary-btn"
                onClick={() => {
                  updateStatus(selectedApplicant.id, 'Shortlisted');
                  setSelectedApplicant(null);
                }}
              >
                <CheckCircle size={17} />
                Shortlist Candidate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
