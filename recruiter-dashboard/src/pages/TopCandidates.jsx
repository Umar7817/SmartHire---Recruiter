
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Sparkles,
  BriefcaseBusiness,
  Users,
  Search,
  GraduationCap,
  MapPin,
  RefreshCw,
  ClipboardCheck,
  Activity,
  X,
  ShieldAlert,
  Clock,
  Monitor,
  Eye
} from 'lucide-react';

export default function TopCandidates() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [error, setError] = useState('');

  // Logs popup states
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateLogs, setCandidateLogs] = useState([]);
  const [attemptInfo, setAttemptInfo] = useState(null);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logsError, setLogsError] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    setLoadingJobs(true);
    setError('');

    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      setJobs([]);
    } else {
      setJobs(data || []);

      if (data?.length) {
        setSelectedJob(data[0].id);
      } else {
        setSelectedJob('');
      }
    }

    setLoadingJobs(false);
  }

  function normalizeSkills(value) {
    if (!value) return [];

    if (Array.isArray(value)) {
      return value
        .map(skill => String(skill).trim().toLowerCase())
        .filter(Boolean);
    }

    return String(value)
      .split(/[,;\n]/)
      .map(skill => skill.trim().toLowerCase())
      .filter(Boolean);
  }

  function calculateMatch(student, job) {
    const studentSkills = normalizeSkills(student.skills);
    const jobSkills = normalizeSkills(job?.skills);

    const matchedSkills = jobSkills.filter(jobSkill =>
      studentSkills.some(studentSkill =>
        studentSkill.includes(jobSkill) ||
        jobSkill.includes(studentSkill)
      )
    );

    const skillScore = jobSkills.length
      ? (matchedSkills.length / jobSkills.length) * 70
      : 0;

    const studentQualification = String(
      student.qualification || student.course || ''
    ).toLowerCase();

    const requiredQualification = String(
      job?.qualification || ''
    ).toLowerCase();

    const qualificationScore =
      requiredQualification &&
      studentQualification &&
      (
        studentQualification.includes(requiredQualification) ||
        requiredQualification.includes(studentQualification)
      )
        ? 20
        : 0;

    const experienceScore =
      student.experience && job?.experience
        ? 10
        : 0;

    const score = Math.min(
      100,
      Math.round(skillScore + qualificationScore + experienceScore)
    );

    return {
      score,
      matchedSkills
    };
  }

  async function fetchCandidates(jobId) {
    if (!jobId) {
      setCandidates([]);
      return;
    }

    setLoadingCandidates(true);
    setError('');
    setCandidates([]);

    try {
      const { data: applications, error: applicationError } =
        await supabase
          .from('applications')
          .select('student_id, job_id')
          .eq('job_id', jobId);

      if (applicationError) throw applicationError;

      const studentIds = [
        ...new Set(
          (applications || [])
            .map(item => item.student_id)
            .filter(Boolean)
        )
      ];

      if (!studentIds.length) {
        setCandidates([]);
        return;
      }

      const { data: assessments, error: assessmentError } =
        await supabase
          .from('assessments')
          .select('id, job_id')
          .eq('job_id', jobId);

      if (assessmentError) throw assessmentError;

      const assessmentIds = [
        ...new Set((assessments || []).map(item => item.id))
      ];

      if (!assessmentIds.length) {
        setCandidates([]);
        setError('No assessments found for this job yet.');
        return;
      }

      // Include attempt_id so we can load exact candidate logs
      const { data: results, error: resultError } =
        await supabase
          .from('assessment_results')
          .select(`
            student_id,
            assessment_id,
            attempt_id,
            percentage,
            evaluated_at
          `)
          .in('assessment_id', assessmentIds)
          .in('student_id', studentIds)
          .order('evaluated_at', { ascending: false });

      if (resultError) throw resultError;

      const latestResults = {};

      (results || []).forEach(result => {
        if (!result.student_id) return;

        if (!latestResults[result.student_id]) {
          latestResults[result.student_id] = result;
        }
      });

      const eligibleStudentIds = studentIds.filter(
        id => latestResults[id]
      );

      if (!eligibleStudentIds.length) {
        setCandidates([]);
        return;
      }

      const { data: profiles, error: profileError } =
        await supabase
          .from('profiles')
          .select(`
            id,
            full_name,
            email,
            phone,
            qualification,
            course,
            branch,
            academic_year,
            skills,
            experience,
            resume_url
          `)
          .in('id', eligibleStudentIds)
          .eq('role', 'student');

      if (profileError) throw profileError;

      const job = jobs.find(item => item.id === jobId);

      const rankedCandidates = (profiles || [])
        .map(student => {
          const profileResult = calculateMatch(student, job);
          const assessmentResult = latestResults[student.id];

          const assessmentScore = Math.max(
            0,
            Math.min(100, Number(assessmentResult.percentage) || 0)
          );

          const profileScore = profileResult.score;

          const finalScore = Math.round(
            (assessmentScore * 0.70) +
            (profileScore * 0.30)
          );

          return {
            ...student,
            assessmentScore: Math.round(assessmentScore * 100) / 100,
            profileScore,
            finalScore,
            matchedSkills: profileResult.matchedSkills,
            assessmentDate: assessmentResult.evaluated_at,
            attemptId: assessmentResult.attempt_id,
            assessmentId: assessmentResult.assessment_id
          };
        })
        .sort((a, b) => {
          if (b.finalScore !== a.finalScore) {
            return b.finalScore - a.finalScore;
          }

          return b.assessmentScore - a.assessmentScore;
        })
        .slice(0, 5);

      setCandidates(rankedCandidates);

    } catch (err) {
      console.error('Top candidates error:', err);
      setError(err.message || 'Unable to load candidates.');
    } finally {
      setLoadingCandidates(false);
    }
  }

  useEffect(() => {
    if (selectedJob && jobs.length) {
      fetchCandidates(selectedJob);
    }
  }, [selectedJob, jobs]);

  // Open candidate logs popup
  async function openCandidateLogs(candidate) {
    setSelectedCandidate(candidate);
    setCandidateLogs([]);
    setAttemptInfo(null);
    setLogsError('');
    setLoadingLogs(true);

    try {
      if (!candidate.attemptId) {
        throw new Error('Assessment attempt information is unavailable.');
      }

      const [logsResponse, attemptResponse] = await Promise.all([
        supabase
          .from('assessment_activity_logs')
          .select('id, event_type, event_details, created_at')
          .eq('attempt_id', candidate.attemptId)
          .eq('student_id', candidate.id)
          .order('created_at', { ascending: true }),

        supabase
          .from('assessment_attempts')
          .select('id, status, started_at, submitted_at')
          .eq('id', candidate.attemptId)
          .maybeSingle()
      ]);

      if (logsResponse.error) throw logsResponse.error;
      if (attemptResponse.error) throw attemptResponse.error;

      setCandidateLogs(logsResponse.data || []);
      setAttemptInfo(attemptResponse.data || null);

    } catch (err) {
      console.error('Candidate logs error:', err);
      setLogsError(err.message || 'Unable to load candidate logs.');
    } finally {
      setLoadingLogs(false);
    }
  }

  function closeLogs() {
    setSelectedCandidate(null);
    setCandidateLogs([]);
    setAttemptInfo(null);
    setLogsError('');
  }

  function getEventCounts() {
    const counts = {
      tabSwitches: 0,
      fullscreenExits: 0,
      starts: 0,
      submissions: 0
    };

    candidateLogs.forEach(log => {
      const event = String(log.event_type || '').toLowerCase();

      if (
        event.includes('tab') ||
        event.includes('window') ||
        event.includes('switch')
      ) {
        counts.tabSwitches++;
      }

      if (event.includes('fullscreen')) {
        counts.fullscreenExits++;
      }

      if (event.includes('start')) {
        counts.starts++;
      }

      if (event.includes('submit')) {
        counts.submissions++;
      }
    });

    return counts;
  }

  function formatDate(date) {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getEventLabel(event) {
    return String(event || 'Activity')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  function getStatusLabel(status) {
    if (!status) return 'Unknown';

    return status.replace(/_/g, ' ');
  }

  const selectedJobDetails = jobs.find(
    job => job.id === selectedJob
  );

  const eventCounts = getEventCounts();

  return (
    <div className="dashboard-content top-candidates-page">

      <div className="content-card top-candidates-header">
        <div>
          <div className="top-candidates-heading">
            <Sparkles size={24} />
            <h2>Top 5 Candidates</h2>
          </div>

          <p>
            Discover the highest-ranked applicants based on assessment
            performance and profile matching.
          </p>
        </div>

        <button
          className="top-candidates-refresh"
          onClick={() => fetchCandidates(selectedJob)}
          disabled={!selectedJob || loadingCandidates}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="content-card top-candidates-filter">
        <label htmlFor="top-candidates-job">
          <BriefcaseBusiness size={18} />
          Select Job
        </label>

        <select
          id="top-candidates-job"
          value={selectedJob}
          onChange={e => setSelectedJob(e.target.value)}
          disabled={loadingJobs || !jobs.length}
        >
          {loadingJobs ? (
            <option>Loading jobs...</option>
          ) : jobs.length === 0 ? (
            <option value="">No jobs available</option>
          ) : (
            jobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))
          )}
        </select>

        {selectedJobDetails && (
          <div className="selected-job-info">
            <span>
              <MapPin size={15} />
              {selectedJobDetails.location || 'Location not specified'}
            </span>

            <span>
              <GraduationCap size={15} />
              {selectedJobDetails.qualification || 'Qualification not specified'}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="top-candidates-error">
          {error}
        </div>
      )}

      <div className="top-candidates-results-title">
        <div>
          <h3>Recommended Candidates</h3>
          <p>Ranked by 70% assessment score + 30% profile match</p>
        </div>

        <span>
          <Users size={17} />
          {candidates.length} Candidates
        </span>
      </div>

      {loadingCandidates ? (
        <div className="content-card top-candidates-empty">
          <RefreshCw size={28} className="loading-icon" />
          <h3>Finding Top Candidates...</h3>
          <p>Evaluating assessment scores and applicant profiles.</p>
        </div>
      ) : candidates.length === 0 ? (
        <div className="content-card top-candidates-empty">
          <Search size={34} />
          <h3>No Eligible Candidates Found</h3>
          <p>
            Students must apply for this job and submit its assessment
            to appear in the ranking.
          </p>
        </div>
      ) : (
        <div className="top-candidates-list">
          {candidates.map((candidate, index) => (
            <div
              className="content-card top-candidate-card"
              key={candidate.id}
            >

              <div className="candidate-rank">
                #{index + 1}
              </div>

              <div className="candidate-main">
                <div className="candidate-avatar">
                  {(candidate.full_name || 'S')
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="candidate-details">
                  <h3>{candidate.full_name || 'Student'}</h3>

                  <p>
                    {candidate.course ||
                      candidate.qualification ||
                      'Qualification not added'}

                    {candidate.branch
                      ? ` • ${candidate.branch}`
                      : ''}
                  </p>

                  <span className="candidate-email">
                    {candidate.email || 'Email not available'}
                  </span>
                </div>
              </div>

              <div className="candidate-match">
                <strong>{candidate.finalScore}%</strong>
                <span>Final Ranking Score</span>

                <div className="match-progress">
                  <div
                    style={{
                      width: `${candidate.finalScore}%`
                    }}
                  />
                </div>
              </div>

              <div className="candidate-ranking-breakdown">
                <div>
                  <ClipboardCheck size={16} />
                  <span>Assessment Score</span>
                  <strong>{candidate.assessmentScore}%</strong>
                </div>

                <div>
                  <GraduationCap size={16} />
                  <span>Profile Match</span>
                  <strong>{candidate.profileScore}%</strong>
                </div>
              </div>

              <div className="candidate-skills">
                <strong>Matched Skills</strong>

                <div className="candidate-skill-tags">
                  {candidate.matchedSkills.length ? (
                    candidate.matchedSkills.map((skill, skillIndex) => (
                      <span key={`${skill}-${skillIndex}`}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span>No matching skills found</span>
                  )}
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
                marginTop: '14px'
              }}>
                {candidate.resume_url && (
                  <a
                    className="candidate-resume-link"
                    href={candidate.resume_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Resume
                  </a>
                )}

                <button
                  onClick={() => openCandidateLogs(candidate)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 14px',
                    border: '1px solid #c7d2fe',
                    borderRadius: '8px',
                    background: '#eef2ff',
                    color: '#4338ca',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Activity size={16} />
                  View Logs
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Candidate Logs Popup */}
      {selectedCandidate && (
        <div
          onClick={closeLogs}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff',
              width: '100%',
              maxWidth: '650px',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.25)'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '12px',
              marginBottom: '22px'
            }}>
              <div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  color: '#4338ca'
                }}>
                  <Activity size={22} />
                  <h2 style={{ margin: 0, fontSize: '21px' }}>
                    Assessment Overview
                  </h2>
                </div>

                <p style={{
                  color: '#64748b',
                  margin: '8px 0 0'
                }}>
                  {selectedCandidate.full_name}
                </p>
              </div>

              <button
                onClick={closeLogs}
                style={{
                  border: 'none',
                  background: '#f1f5f9',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {loadingLogs ? (
              <div style={{
                textAlign: 'center',
                padding: '45px 10px',
                color: '#64748b'
              }}>
                <RefreshCw size={28} />
                <p>Loading candidate activity...</p>
              </div>
            ) : logsError ? (
              <div style={{
                padding: '16px',
                background: '#fef2f2',
                color: '#b91c1c',
                borderRadius: '10px'
              }}>
                {logsError}
              </div>
            ) : (
              <>
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '15px',
                  borderRadius: '11px',
                  marginBottom: '18px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div>
                      <span style={{
                        color: '#64748b',
                        fontSize: '12px'
                      }}>
                        Assessment Score
                      </span>
                      <h2 style={{
                        margin: '4px 0 0',
                        color: '#2563eb'
                      }}>
                        {selectedCandidate.assessmentScore}%
                      </h2>
                    </div>

                    <div>
                      <span style={{
                        color: '#64748b',
                        fontSize: '12px'
                      }}>
                        Attempt Status
                      </span>
                      <h3 style={{
                        margin: '7px 0 0',
                        textTransform: 'capitalize',
                        color: '#15803d'
                      }}>
                        {getStatusLabel(attemptInfo?.status || 'Unknown')}
                      </h3>
                    </div>
                  </div>
                </div>

                <h3 style={{
                  fontSize: '15px',
                  marginBottom: '12px'
                }}>
                  Activity Summary
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '10px',
                  marginBottom: '22px'
                }}>
                  <div style={{
                    padding: '15px',
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    borderRadius: '10px'
                  }}>
                    <ShieldAlert size={20} color="#ea580c" />
                    <h2 style={{ margin: '8px 0 2px', color: '#c2410c' }}>
                      {eventCounts.tabSwitches}
                    </h2>
                    <span style={{ fontSize: '12px', color: '#7c2d12' }}>
                      Tab / Window Switches
                    </span>
                  </div>

                  <div style={{
                    padding: '15px',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '10px'
                  }}>
                    <Monitor size={20} color="#dc2626" />
                    <h2 style={{ margin: '8px 0 2px', color: '#b91c1c' }}>
                      {eventCounts.fullscreenExits}
                    </h2>
                    <span style={{ fontSize: '12px', color: '#7f1d1d' }}>
                      Fullscreen Events
                    </span>
                  </div>

                  <div style={{
                    padding: '15px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '10px'
                  }}>
                    <Activity size={20} color="#2563eb" />
                    <h2 style={{ margin: '8px 0 2px', color: '#1d4ed8' }}>
                      {candidateLogs.length}
                    </h2>
                    <span style={{ fontSize: '12px', color: '#1e40af' }}>
                      Total Activities
                    </span>
                  </div>
                </div>

                <h3 style={{
                  fontSize: '15px',
                  marginBottom: '12px'
                }}>
                  Assessment Timeline
                </h3>

                <div style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '14px'
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    marginBottom: '15px'
                  }}>
                    <Clock size={17} color="#2563eb" />
                    <div>
                      <strong style={{ fontSize: '13px' }}>
                        Assessment Started
                      </strong>
                      <p style={{
                        margin: '4px 0 0',
                        color: '#64748b',
                        fontSize: '12px'
                      }}>
                        {formatDate(attemptInfo?.started_at)}
                      </p>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '10px'
                  }}>
                    <ClipboardCheck size={17} color="#16a34a" />
                    <div>
                      <strong style={{ fontSize: '13px' }}>
                        Assessment Submitted
                      </strong>
                      <p style={{
                        margin: '4px 0 0',
                        color: '#64748b',
                        fontSize: '12px'
                      }}>
                        {formatDate(attemptInfo?.submitted_at)}
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{
                  marginTop: '16px',
                  padding: '12px 14px',
                  borderRadius: '9px',
                  background: '#f8fafc',
                  color: '#475569',
                  fontSize: '12px',
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'flex-start'
                }}>
                  <Eye size={16} />
                  <span>
                    This is an activity overview, not a complete raw log.
                    Activity counts are based on recorded event types.
                    These events alone do not prove misconduct.
                  </span>
                </div>
              </>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '20px'
            }}>
              <button
                onClick={closeLogs}
                style={{
                  padding: '10px 20px',
                  background: '#1e293b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
