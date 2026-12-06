
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AssessmentLogs({ jobs = [] }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState('all');

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError('');

      // 1. Logged-in recruiter
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData.user;
      if (!user) throw new Error('Recruiter login not found.');

      // 2. Recruiter's assessments
      const { data: assessments, error: assessmentError } =
        await supabase
          .from('assessments')
          .select('id, title, job_id')
          .eq('recruiter_id', user.id);

      if (assessmentError) throw assessmentError;

      if (!assessments?.length) {
        setLogs([]);
        return;
      }

      const assessmentIds = assessments.map(item => item.id);

      // 3. Activity logs (RLS restricts these to recruiter's assessments)
      const { data: activityLogs, error: logsError } =
        await supabase
          .from('assessment_activity_logs')
          .select('id, attempt_id, student_id, event_type, event_details, created_at')
          .order('created_at', { ascending: false });

      if (logsError) throw logsError;

      if (!activityLogs?.length) {
        setLogs([]);
        return;
      }

      // 4. Attempts
      const attemptIds = [
        ...new Set(activityLogs.map(log => log.attempt_id).filter(Boolean))
      ];

      const { data: attempts, error: attemptsError } =
        await supabase
          .from('assessment_attempts')
          .select('id, assessment_id, student_id, status, submitted_at')
          .in('id', attemptIds);

      if (attemptsError) throw attemptsError;

      // 5. Student profiles
      const studentIds = [
        ...new Set(activityLogs.map(log => log.student_id).filter(Boolean))
      ];

      const { data: profiles, error: profilesError } =
        await supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', studentIds);

      if (profilesError) throw profilesError;

      // 6. Join all data
      const attemptMap = Object.fromEntries(
        (attempts || []).map(item => [item.id, item])
      );

      const profileMap = Object.fromEntries(
        (profiles || []).map(item => [item.id, item])
      );

      const assessmentMap = Object.fromEntries(
        assessments.map(item => [item.id, item])
      );

      const combinedLogs = activityLogs
        .map(log => {
          const attempt = attemptMap[log.attempt_id];
          const assessment = attempt
            ? assessmentMap[attempt.assessment_id]
            : null;

          const profile = profileMap[log.student_id];

          return {
            ...log,
            studentName: profile?.full_name || 'Unknown Student',
            studentEmail: profile?.email || '',
            assessmentTitle: assessment?.title || 'Assessment',
            jobId: assessment?.job_id || '',
            attemptStatus: attempt?.status || 'Unknown'
          };
        })
        .filter(log => log.assessmentTitle !== 'Assessment');

      setLogs(combinedLogs);
    } catch (err) {
      console.error('Assessment logs error:', err);
      setError(err.message || 'Unable to load assessment logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    return selectedJob === 'all' || log.jobId === selectedJob;
  });

  const formatEvent = event => {
    if (!event) return 'Activity';

    return event
      .replace(/_/g, ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());
  };

  const formatDate = date => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEventColor = event => {
    const value = (event || '').toLowerCase();

    if (value.includes('submit')) return '#16a34a';
    if (value.includes('tab') || value.includes('switch')) return '#dc2626';
    if (value.includes('fullscreen')) return '#d97706';
    if (value.includes('start')) return '#2563eb';

    return '#64748b';
  };

  return (
    <div className="dashboard-content">
      <div className="content-card">

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '22px'
        }}>
          <div>
            <h2 style={{ margin: 0 }}>Assessment Activity Logs</h2>
            <p style={{ color: '#64748b', marginTop: '6px' }}>
              Monitor student activities during assessments.
            </p>
          </div>

          <button
            onClick={loadLogs}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              background: '#2563eb',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            ↻ Refresh
          </button>
        </div>

        <div style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}>
          <div style={{
            background: '#eff6ff',
            padding: '16px 22px',
            borderRadius: '10px',
            minWidth: '140px'
          }}>
            <h3 style={{ margin: 0, color: '#2563eb' }}>
              {logs.length}
            </h3>
            <span style={{ color: '#475569', fontSize: '13px' }}>
              Total Activities
            </span>
          </div>

          <div style={{
            background: '#f0fdf4',
            padding: '16px 22px',
            borderRadius: '10px',
            minWidth: '140px'
          }}>
            <h3 style={{ margin: 0, color: '#16a34a' }}>
              {new Set(logs.map(log => log.student_id)).size}
            </h3>
            <span style={{ color: '#475569', fontSize: '13px' }}>
              Students Monitored
            </span>
          </div>
        </div>

        <div style={{ marginBottom: '18px' }}>
          <select
            value={selectedJob}
            onChange={e => setSelectedJob(e.target.value)}
            style={{
              padding: '10px 14px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              minWidth: '220px'
            }}
          >
            <option value="all">All Jobs</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading assessment activities...</p>
        ) : error ? (
          <div style={{ color: '#dc2626', padding: '15px' }}>
            {error}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 15px',
            color: '#64748b'
          }}>
            <h3>No Activity Logs Found</h3>
            <p>Student assessment activities will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '750px'
            }}>
              <thead>
                <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                  {[
                    'Student',
                    'Assessment',
                    'Activity',
                    'Date & Time',
                    'Details'
                  ].map(heading => (
                    <th key={heading} style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0',
                      fontSize: '13px'
                    }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0'
                    }}>
                      <strong>{log.studentName}</strong>
                      <div style={{
                        color: '#64748b',
                        fontSize: '12px'
                      }}>
                        {log.studentEmail}
                      </div>
                    </td>

                    <td style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0'
                    }}>
                      {log.assessmentTitle}
                    </td>

                    <td style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0'
                    }}>
                      <span style={{
                        background: `${getEventColor(log.event_type)}18`,
                        color: getEventColor(log.event_type),
                        padding: '5px 9px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        whiteSpace: 'nowrap'
                      }}>
                        {formatEvent(log.event_type)}
                      </span>
                    </td>

                    <td style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0',
                      whiteSpace: 'nowrap',
                      fontSize: '13px'
                    }}>
                      {formatDate(log.created_at)}
                    </td>

                    <td style={{
                      padding: '13px',
                      borderBottom: '1px solid #e2e8f0',
                      fontSize: '12px',
                      maxWidth: '220px',
                      overflowWrap: 'anywhere'
                    }}>
                      {log.event_details
                        ? JSON.stringify(log.event_details)
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
