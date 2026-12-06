
import { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  Clock,
  Users,
  Video,
  MapPin,
  Pencil,
  Trash2,
  X,
  CalendarDays
} from 'lucide-react';
import { supabase } from '../lib/supabase.js';

export default function Interviews() {
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    applicantId: '',
    candidate: '',
    position: '',
    date: '',
    time: '',
    mode: 'Online',
    location: '',
    status: 'Scheduled',
    notes: ''
  };

  const [formData, setFormData] = useState(emptyForm);

  // Fetch applicants and interviews from Supabase
  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const recruiterId = authData.user?.id;

      if (!recruiterId) {
        throw new Error('Recruiter login required.');
      }

      // Fetch applications
      const { data: applications, error: appError } =
        await supabase
          .from('applications')
          .select('id, student_id, job_id, recruiter_id, applied_at')
          .eq('recruiter_id', recruiterId)
          .order('applied_at', { ascending: false });

      if (appError) throw appError;

      const studentIds = [
        ...new Set((applications || []).map(a => a.student_id))
      ];

      const jobIds = [
        ...new Set((applications || []).map(a => a.job_id))
      ];

      let profiles = [];
      let jobs = [];

      if (studentIds.length > 0) {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', studentIds);

        if (error) throw error;
        profiles = data || [];
      }

      if (jobIds.length > 0) {
        const { data, error } = await supabase
          .from('jobs')
          .select('id, title')
          .in('id', jobIds);

        if (error) throw error;
        jobs = data || [];
      }

      const profileMap = Object.fromEntries(
        profiles.map(p => [p.id, p])
      );

      const jobMap = Object.fromEntries(
        jobs.map(j => [j.id, j])
      );

      const formattedApplicants = (applications || []).map(app => ({
        id: app.id,
        studentId: app.student_id,
        jobId: app.job_id,
        recruiterId: app.recruiter_id,
        name: profileMap[app.student_id]?.full_name || 'Unknown Candidate',
        position: jobMap[app.job_id]?.title || 'Unknown Position'
      }));

      setApplicants(formattedApplicants);

      // Fetch interviews
      const { data: interviewData, error: interviewError } =
        await supabase
          .from('interviews')
          .select('*')
          .eq('recruiter_id', recruiterId)
          .order('interview_date', { ascending: true });

      if (interviewError) throw interviewError;

      const applicantMap = Object.fromEntries(
        formattedApplicants.map(a => [a.id, a])
      );

      const formattedInterviews = (interviewData || []).map(item => {
        const applicant = applicantMap[item.application_id];

        return {
          id: item.id,
          applicantId: item.application_id,
          candidate: applicant?.name || 'Candidate',
          position: applicant?.position || 'Position',
          studentId: item.student_id,
          jobId: item.job_id,
          date: item.interview_date,
          time: item.interview_time?.slice(0, 5) || '',
          mode: item.mode,
          location: item.location,
          status: item.status,
          notes: item.notes || ''
        };
      });

      setInterviews(formattedInterviews);

    } catch (error) {
      console.error('Interview fetch error:', error);
      alert(error.message || 'Unable to load interviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCandidateChange = (id) => {
    const applicant = applicants.find(
      a => String(a.id) === id
    );

    setFormData(current => ({
      ...current,
      applicantId: id,
      candidate: applicant?.name || '',
      position: applicant?.position || ''
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.applicantId) {
      alert('Please select a candidate.');
      return;
    }

    if (!formData.location.trim()) {
      alert('Please enter meeting link or venue.');
      return;
    }

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const recruiterId = authData.user?.id;

      const applicant = applicants.find(
        a => a.id === formData.applicantId
      );

      if (!applicant) {
        throw new Error('Selected applicant not found.');
      }

      const payload = {
        application_id: applicant.id,
        recruiter_id: recruiterId,
        student_id: applicant.studentId,
        job_id: applicant.jobId,
        interview_date: formData.date,
        interview_time: formData.time,
        mode: formData.mode,
        location: formData.location.trim(),
        status: formData.status,
        notes: formData.notes
      };

      if (editingId) {
        const { error } = await supabase
          .from('interviews')
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('interviews')
          .insert(payload);

        if (error) throw error;
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);

      await fetchData();

    } catch (error) {
      console.error('Interview save error:', error);
      alert(error.message || 'Unable to save interview.');
    }
  };

  const deleteInterview = async (id) => {
    if (!window.confirm('Delete this interview?')) return;

    try {
      const { error } = await supabase
        .from('interviews')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchData();

    } catch (error) {
      console.error('Interview delete error:', error);
      alert(error.message || 'Unable to delete interview.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { error } = await supabase
        .from('interviews')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      setInterviews(current =>
        current.map(item =>
          item.id === id ? { ...item, status } : item
        )
      );

    } catch (error) {
      console.error('Status update error:', error);
      alert(error.message || 'Unable to update status.');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const filteredInterviews = interviews.filter(item =>
    item.candidate.toLowerCase().includes(search.toLowerCase()) ||
    item.position.toLowerCase().includes(search.toLowerCase())
  );

  const upcomingCount = interviews.filter(
    item => item.status === 'Scheduled' && item.date >= today
  ).length;

  const completedCount = interviews.filter(
    item => item.status === 'Completed'
  ).length;

  const cancelledCount = interviews.filter(
    item => item.status === 'Cancelled'
  ).length;

  return (
    <div className="dashboard-content">

      <div className="welcome-section">
        <div>
          <h2>Interview Scheduling</h2>
          <p>Schedule and manage your candidate interviews.</p>
        </div>

        <button className="primary-btn" onClick={openNewForm}>
          <Plus size={18} />
          Schedule Interview
        </button>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon blue">
            <CalendarCheck size={21} />
          </div>
          <div>
            <span>Total Interviews</span>
            <h3>{interviews.length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Upcoming</span>
            <h3>{upcomingCount}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Users size={21} />
          </div>
          <div>
            <span>Completed</span>
            <h3>{completedCount}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <X size={21} />
          </div>
          <div>
            <span>Cancelled</span>
            <h3>{cancelledCount}</h3>
          </div>
        </div>

      </div>

      <div className="content-card interviews-card">

        <div className="interviews-toolbar">
          <div>
            <h3>All Interviews</h3>
            <p>View and manage scheduled interviews.</p>
          </div>

          <input
            type="search"
            className="interview-search"
            placeholder="Search candidates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="interviews-list">

          {loading ? (
            <div className="interviews-empty">
              <p>Loading interviews...</p>
            </div>
          ) : (
            <>
              {filteredInterviews.map(item => (
                <div className="interview-row" key={item.id}>

                  <div className="interview-date-box">
                    <CalendarDays size={19} />
                    <strong>
                      {new Date(item.date + 'T00:00:00').toLocaleDateString(
                        'en-IN',
                        { day: '2-digit', month: 'short' }
                      )}
                    </strong>
                    <span>
                      {new Date(item.date + 'T00:00:00').getFullYear()}
                    </span>
                  </div>

                  <div className="interview-candidate">
                    <h4>{item.candidate}</h4>
                    <p>{item.position}</p>
                    <span>
                      <Clock size={13} />
                      {item.time}
                    </span>
                  </div>

                  <div className="interview-mode">
                    {item.mode === 'Online' ? (
                      <Video size={17} />
                    ) : (
                      <MapPin size={17} />
                    )}
                    <span>{item.mode}</span>
                  </div>

                  <div className="interview-status">
                    <select
                      value={item.status}
                      onChange={e => updateStatus(item.id, e.target.value)}
                      className={`interview-status-select ${item.status.toLowerCase()}`}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="interview-actions">
                    <button
                      className="icon-action-btn"
                      onClick={() => handleEdit(item)}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="icon-action-btn danger"
                      onClick={() => deleteInterview(item.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                </div>
              ))}

              {filteredInterviews.length === 0 && (
                <div className="interviews-empty">
                  <CalendarCheck size={38} />
                  <h3>No interviews found</h3>
                  <p>Schedule your first candidate interview.</p>
                </div>
              )}
            </>
          )}

        </div>

        <div className="jobs-footer">
          Showing {filteredInterviews.length} of {interviews.length} interviews
        </div>

      </div>

      {showForm && (
        <div
          className="applicant-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="applicant-modal interview-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="applicant-modal-header">
              <h3>
                {editingId ? 'Edit Interview' : 'Schedule New Interview'}
              </h3>
              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="interview-form" onSubmit={handleSubmit}>

              <div className="interview-form-group full">
                <label>Select Candidate *</label>
                <select
                  value={formData.applicantId}
                  onChange={e => handleCandidateChange(e.target.value)}
                  required
                >
                  <option value="">Choose candidate</option>
                  {applicants.map(applicant => (
                    <option key={applicant.id} value={applicant.id}>
                      {applicant.name} - {applicant.position}
                    </option>
                  ))}
                </select>
              </div>

              <div className="interview-form-group full">
                <label>Job Position</label>
                <input value={formData.position} readOnly />
              </div>

              <div className="interview-form-grid">
                <div className="interview-form-group">
                  <label>Interview Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    min={today}
                    onChange={e =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="interview-form-group">
                  <label>Interview Time *</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={e =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="interview-form-grid">
                <div className="interview-form-group">
                  <label>Interview Mode</label>
                  <select
                    value={formData.mode}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        mode: e.target.value,
                        location: ''
                      })
                    }
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                <div className="interview-form-group">
                  <label>
                    {formData.mode === 'Online' ? 'Meeting Link *' : 'Venue *'}
                  </label>
                  <input
                    value={formData.location}
                    onChange={e =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder={
                      formData.mode === 'Online'
                        ? 'Enter meeting link'
                        : 'Enter interview venue'
                    }
                    required
                  />
                </div>
              </div>

              <div className="interview-form-group full">
                <label>Interview Notes</label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={e =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Add instructions or notes..."
                />
              </div>

              <div className="interview-form-group full">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={e =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="interview-form-actions">
                <button
                  type="button"
                  className="back-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={applicants.length === 0}
                >
                  <CalendarCheck size={17} />
                  {editingId ? 'Update Interview' : 'Schedule Interview'}
                </button>
              </div>

              {applicants.length === 0 && (
                <p className="interview-help">
                  No applicants available. Add candidates first.
                </p>
              )}

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
