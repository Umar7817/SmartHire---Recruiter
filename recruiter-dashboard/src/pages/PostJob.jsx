
import { useState } from 'react';
import {
  BriefcaseBusiness,
  IndianRupee,
  FileText,
  Send,
  Save,
  ArrowLeft
} from 'lucide-react';

export default function PostJob({ onPublish, onCancel, initialData = null }) {
  const [form, setForm] = useState(() => ({
    title: initialData?.title || '',
    department: initialData?.department || '',
    location: initialData?.location || '',
    type: initialData?.type || 'Full Time',
    experience: initialData?.experience || '',
    salary: initialData?.salary || '',
    openings: initialData?.openings || '1',
    qualification: initialData?.qualification || '',
    skills: initialData?.skills || '',
    description: initialData?.description || '',
    responsibilities: initialData?.responsibilities || '',
    requirements: initialData?.requirements || ''
  }));

  const [error, setError] = useState('');

  const isEditing = Boolean(initialData);

  const updateField = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.department ||
      !form.location.trim() ||
      !form.experience.trim() ||
      !form.description.trim()
    ) {
      setError('Please fill all required fields.');
      return;
    }

    onPublish({
      ...initialData,
      ...form,
      id: initialData?.id || Date.now(),
      applicants: initialData?.applicants ?? 0,
      status: initialData?.status || 'Active',
      posted: initialData?.posted || 'Just now'
    });
  };

  return (
    <div className="dashboard-content post-job-page">
      <div className="welcome-section">
        <div>
          <h2>{isEditing ? 'Edit Job Posting' : 'Create Job Posting'}</h2>
          <p>
            {isEditing
              ? 'Update the details of your job opportunity.'
              : 'Share a new opportunity with talented candidates.'}
          </p>
        </div>

        <button type="button" className="back-btn" onClick={onCancel}>
          <ArrowLeft size={17} />
          Back to Jobs
        </button>
      </div>

      <form className="content-card post-job-form" onSubmit={handleSubmit}>
        <div className="form-section-heading">
          <div className="form-section-icon">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <h3>Basic Job Information</h3>
            <p>Enter the basic details of the position.</p>
          </div>
        </div>

        <div className="post-form-grid">
          <div className="form-field full-width">
            <label>Job Title *</label>
            <input name="title" value={form.title} onChange={updateField} placeholder="e.g. Senior React Developer" />
          </div>

          <div className="form-field">
            <label>Department *</label>
            <select name="department" value={form.department} onChange={updateField}>
              <option value="">Select Department</option>
              <option>Engineering</option>
              <option>Design</option>
              <option>Marketing</option>
              <option>Human Resources</option>
              <option>Finance</option>
              <option>Sales</option>
              <option>Operations</option>
            </select>
          </div>

          <div className="form-field">
            <label>Job Type *</label>
            <select name="type" value={form.type} onChange={updateField}>
              <option>Full Time</option>
              <option>Part Time</option>
              <option>Internship</option>
              <option>Contract</option>
            </select>
          </div>

          <div className="form-field">
            <label>Location *</label>
            <input name="location" value={form.location} onChange={updateField} placeholder="e.g. Ahmedabad / Remote" />
          </div>

          <div className="form-field">
            <label>Experience Required *</label>
            <input name="experience" value={form.experience} onChange={updateField} placeholder="e.g. 0-2 Years" />
          </div>

          <div className="form-field">
            <label>Annual Salary (LPA)</label>
            <div className="input-with-icon">
              <IndianRupee size={17} />
              <input name="salary" value={form.salary} onChange={updateField} placeholder="e.g. 4-6 LPA" />
            </div>
          </div>

          <div className="form-field">
            <label>Number of Openings</label>
            <input type="number" min="1" name="openings" value={form.openings} onChange={updateField} />
          </div>

          <div className="form-field full-width">
            <label>Required Qualification</label>
            <input name="qualification" value={form.qualification} onChange={updateField} placeholder="e.g. B.Tech / BCA / MCA" />
          </div>

          <div className="form-field full-width">
            <label>Required Skills</label>
            <input name="skills" value={form.skills} onChange={updateField} placeholder="e.g. React, JavaScript, HTML, CSS" />
            <span className="field-hint">Separate multiple skills with commas.</span>
          </div>
        </div>

        <div className="form-divider"></div>

        <div className="form-section-heading">
          <div className="form-section-icon">
            <FileText size={20} />
          </div>
          <div>
            <h3>Job Description</h3>
            <p>Describe the role and expectations.</p>
          </div>
        </div>

        <div className="form-field full-width">
          <label>Job Description *</label>
          <textarea name="description" value={form.description} onChange={updateField} rows="5" placeholder="Write an overview of this job role..." />
        </div>

        <div className="form-field full-width">
          <label>Key Responsibilities</label>
          <textarea name="responsibilities" value={form.responsibilities} onChange={updateField} rows="4" placeholder="Describe the key responsibilities..." />
        </div>

        <div className="form-field full-width">
          <label>Additional Requirements</label>
          <textarea name="requirements" value={form.requirements} onChange={updateField} rows="4" placeholder="Mention any additional requirements..." />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="post-form-actions">
          <button type="button" className="back-btn" onClick={onCancel}>
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            {isEditing ? <Save size={17} /> : <Send size={17} />}
            {isEditing ? 'Save Changes' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
