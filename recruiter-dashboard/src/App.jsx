
// import { useState, useEffect } from 'react';

// import Sidebar from './components/Sidebar.jsx';
// import Header from './components/Header.jsx';

// import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
// import ManageJobs, { initialJobs } from './pages/ManageJobs.jsx';
// import PostJob from './pages/PostJob.jsx';
// import Applicants from './pages/Applicants.jsx';
// import CompanyProfile from './pages/CompanyProfile.jsx';
// import Interviews from './pages/Interviews.jsx';

// import RecruiterLogin from './pages/auth/RecruiterLogin.jsx';
// import { supabase } from './lib/supabase';

// import './styles/recruiter.css';

// const pageDetails = {
//   dashboard: {
//     title: 'Dashboard',
//     subtitle: 'Welcome to your recruitment workspace'
//   },
//   jobs: {
//     title: 'Manage Jobs',
//     subtitle: 'Manage and monitor your job openings'
//   },
//   'post-job': {
//     title: 'Post a Job',
//     subtitle: 'Create a new job opportunity'
//   },
//   applicants: {
//     title: 'Applicants',
//     subtitle: 'Review and manage your candidates'
//   },
//   interviews: {
//     title: 'Interview Scheduling',
//     subtitle: 'Schedule and manage your candidate interviews'
//   },
//   company: {
//     title: 'Company Profile',
//     subtitle: 'Manage your company information'
//   }
// };

// function App() {
//   const [session, setSession] = useState(null);
//   const [authLoading, setAuthLoading] = useState(true);
//   const [authorized, setAuthorized] = useState(false);
//   const [roleLoading, setRoleLoading] = useState(false);

//   const [activePage, setActivePage] = useState('dashboard');
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [editingJob, setEditingJob] = useState(null);

//   const [jobs, setJobs] = useState(() => {
//     try {
//       const savedJobs = localStorage.getItem('recruiterJobs');
//       return savedJobs ? JSON.parse(savedJobs) : initialJobs;
//     } catch {
//       return initialJobs;
//     }
//   });

//   // Check existing login session
//   useEffect(() => {
//     let mounted = true;

//     const checkSession = async () => {
//       const { data, error } = await supabase.auth.getSession();

//       if (!mounted) return;

//       if (error) {
//         setSession(null);
//       } else {
//         setSession(data.session);
//       }

//       setAuthLoading(false);
//     };

//     checkSession();

//     const {
//       data: { subscription }
//     } = supabase.auth.onAuthStateChange((_event, newSession) => {
//       setSession(newSession);
//     });

//     return () => {
//       mounted = false;
//       subscription.unsubscribe();
//     };
//   }, []);

//   // Verify recruiter role from database
//   useEffect(() => {
//     let mounted = true;

//     const verifyRecruiter = async () => {
//       setAuthorized(false);

//       if (!session?.user) {
//         setRoleLoading(false);
//         return;
//       }

//       setRoleLoading(true);

//       const { data, error } = await supabase
//         .from('profiles')
//         .select('role')
//         .eq('id', session.user.id)
//         .single();

//       if (!mounted) return;

//       if (!error && data?.role === 'recruiter') {
//         setAuthorized(true);
//       } else {
//         await supabase.auth.signOut();
//         setSession(null);
//         setAuthorized(false);
//       }

//       setRoleLoading(false);
//     };

//     verifyRecruiter();

//     return () => {
//       mounted = false;
//     };
//   }, [session]);

//   // Save jobs locally
//   useEffect(() => {
//     localStorage.setItem('recruiterJobs', JSON.stringify(jobs));
//   }, [jobs]);

// const handleLogout = async () => {
//   try {
//     const { error } = await supabase.auth.signOut();

//     if (error) {
//       console.error('Supabase logout error:', error.message);
//     }
//   } catch (error) {
//     console.error('Logout network error:', error);
//   } finally {
//     await supabase.auth.signOut({ scope: 'local' });

//     setSession(null);
//     setAuthorized(false);
//     setActivePage('dashboard');
//   }
// };
//   const currentPage =
//     pageDetails[activePage] || pageDetails.dashboard;

//   const handleSaveJob = (jobData) => {
//     if (editingJob) {
//       setJobs((current) =>
//         current.map((job) =>
//           job.id === jobData.id ? jobData : job
//         )
//       );

//       setEditingJob(null);
//     } else {
//       setJobs((current) => [jobData, ...current]);
//     }

//     setActivePage('jobs');
//   };

//   const handleEditJob = (job) => {
//     setEditingJob(job);
//     setActivePage('post-job');
//   };

//   const handleCancelJob = () => {
//     setEditingJob(null);
//     setActivePage('jobs');
//   };

//   // Initial authentication loading
//   if (authLoading || (session && roleLoading)) {
//     return (
//       <div className="recruiter-auth-page">
//         <div className="recruiter-auth-card">
//           <h1>SMART HIRE</h1>
//           <p>Checking your account...</p>
//         </div>
//       </div>
//     );
//   }

//   // Only authenticated recruiters can access dashboard
//   if (!session || !authorized) {
//     return <RecruiterLogin />;
//   }

//   return (
//     <div className="recruiter-layout">

//       <Sidebar
//         activePage={activePage}
//         setActivePage={(page) => {
//           setEditingJob(null);
//           setActivePage(page);
//         }}
//         open={sidebarOpen}
//         setOpen={setSidebarOpen}
//       />

//       <main className="recruiter-main">

//         <Header
//           title={
//             activePage === 'post-job' && editingJob
//               ? 'Edit Job'
//               : currentPage.title
//           }
//           subtitle={
//             activePage === 'post-job' && editingJob
//               ? 'Update your job details'
//               : currentPage.subtitle
//           }
//           setOpen={setSidebarOpen}
//         />

//         <div style={{
//           display: 'flex',
//           justifyContent: 'flex-end',
//           padding: '0 24px 12px'
//         }}>
//           <button
//             onClick={handleLogout}
//             style={{
//               padding: '9px 18px',
//               border: '1px solid #dbe2ea',
//               borderRadius: '8px',
//               background: '#fff',
//               color: '#334155',
//               cursor: 'pointer',
//               fontWeight: 600
//             }}
//           >
//             Logout
//           </button>
//         </div>

//         {activePage === 'dashboard' ? (

//           <RecruiterDashboard
//             jobs={jobs}
//             onPostJob={() => {
//               setEditingJob(null);
//               setActivePage('post-job');
//             }}
//             onViewApplicants={(page) =>
//               setActivePage(
//                 page === 'jobs' ? 'jobs' : 'applicants'
//               )
//             }
//           />

//         ) : activePage === 'jobs' ? (

//           <ManageJobs
//             jobs={jobs}
//             setJobs={setJobs}
//             onPostJob={() => {
//               setEditingJob(null);
//               setActivePage('post-job');
//             }}
//             onEditJob={handleEditJob}
//           />

//         ) : activePage === 'post-job' ? (

//           <PostJob
//             key={editingJob?.id || 'new-job'}
//             initialData={editingJob}
//             onPublish={handleSaveJob}
//             onCancel={handleCancelJob}
//           />

//         ) : activePage === 'applicants' ? (

//           <Applicants />

//         ) : activePage === 'interviews' ? (

//           <Interviews />

//         ) : activePage === 'company' ? (

//           <CompanyProfile />

//         ) : (

//           <div className="dashboard-content">
//             <div className="content-card">
//               <h3>{currentPage.title}</h3>
//               <p>This section will be developed next.</p>
//             </div>
//           </div>

//         )}

//       </main>
//     </div>
//   );
// }

// export default App;


import { useState, useEffect } from 'react';

import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';

import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import ManageJobs from './pages/ManageJobs.jsx';
import PostJob from './pages/PostJob.jsx';
import Applicants from './pages/Applicants.jsx';
import CompanyProfile from './pages/CompanyProfile.jsx';
import Interviews from './pages/Interviews.jsx';

import RecruiterLogin from './pages/auth/RecruiterLogin.jsx';
import { supabase } from './lib/supabase';

import './styles/recruiter.css';

const pageDetails = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Welcome to your recruitment workspace'
  },
  jobs: {
    title: 'Manage Jobs',
    subtitle: 'Manage and monitor your job openings'
  },
  'post-job': {
    title: 'Post a Job',
    subtitle: 'Create a new job opportunity'
  },
  applicants: {
    title: 'Applicants',
    subtitle: 'Review and manage your candidates'
  },
  interviews: {
    title: 'Interview Scheduling',
    subtitle: 'Schedule and manage your candidate interviews'
  },
  company: {
    title: 'Company Profile',
    subtitle: 'Manage your company information'
  }
};

// Convert Supabase job row into the format used by the UI
const formatJob = (job) => ({
  ...job,
  applicants: job.applicants ?? 0,
  openings: job.openings ?? 1,
  posted: job.created_at
    ? new Date(job.created_at).toLocaleDateString('en-IN')
    : 'Just now'
});

// Only send fields that actually exist in the jobs table
const getJobPayload = (job) => ({
  title: job.title,
  department: job.department,
  location: job.location,
  type: job.type,
  experience: job.experience,
  salary: job.salary || '',
  description: job.description,
  requirements: job.requirements || '',
  responsibilities: job.responsibilities || '',
  qualification: job.qualification || '',
  skills: job.skills || '',
  openings: Number(job.openings) || 1,
  status: job.status || 'Active',
  updated_at: new Date().toISOString()
});

function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);

  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);

  // Check existing login session
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setSession(null);
      } else {
        setSession(data.session);
      }

      setAuthLoading(false);
    };

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Verify recruiter role from database
  useEffect(() => {
    let mounted = true;

    const verifyRecruiter = async () => {
      setAuthorized(false);

      if (!session?.user) {
        setRoleLoading(false);
        setJobs([]);
        return;
      }

      setRoleLoading(true);

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (!mounted) return;

      if (!error && data?.role === 'recruiter') {
        setAuthorized(true);
      } else {
        await supabase.auth.signOut();
        setSession(null);
        setAuthorized(false);
      }

      setRoleLoading(false);
    };

    verifyRecruiter();

    return () => {
      mounted = false;
    };
  }, [session?.user?.id]);

  // Load jobs belonging to the logged-in recruiter
  useEffect(() => {
    let mounted = true;

    const loadJobs = async () => {
      if (!authorized || !session?.user?.id) return;

      setJobsLoading(true);

      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false });

      if (!mounted) return;

      if (error) {
        console.error('Jobs loading error:', error.message);
        alert('Unable to load jobs: ' + error.message);
      } else {
        setJobs((data || []).map(formatJob));
      }

      setJobsLoading(false);
    };

    loadJobs();

    return () => {
      mounted = false;
    };
  }, [authorized, session?.user?.id]);

  // Create or update a job in Supabase
  const handleSaveJob = async (jobData) => {
    try {
      const payload = getJobPayload(jobData);

      if (editingJob) {
        const { data, error } = await supabase
          .from('jobs')
          .update(payload)
          .eq('id', editingJob.id)
          .select()
          .single();

        if (error) throw error;

        setJobs((current) =>
          current.map((job) =>
            job.id === editingJob.id ? formatJob(data) : job
          )
        );

        setEditingJob(null);
      } else {
        const { data, error } = await supabase
          .from('jobs')
          .insert({
            ...payload,
            recruiter_id: session.user.id
          })
          .select()
          .single();

        if (error) throw error;

        setJobs((current) => [formatJob(data), ...current]);
      }

      setActivePage('jobs');
    } catch (error) {
      console.error('Save job error:', error.message);
      alert('Unable to save job: ' + error.message);
    }
  };

  // Update job status in Supabase
  const handleToggleJobStatus = async (job) => {
    const newStatus = job.status === 'Active' ? 'Paused' : 'Active';

    const { data, error } = await supabase
      .from('jobs')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', job.id)
      .select()
      .single();

    if (error) {
      alert('Unable to update job: ' + error.message);
      return;
    }

    setJobs((current) =>
      current.map((item) =>
        item.id === job.id ? formatJob(data) : item
      )
    );
  };

  // Delete job from Supabase
  const handleDeleteJob = async (id) => {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id);

    if (error) {
      alert('Unable to delete job: ' + error.message);
      return;
    }

    setJobs((current) => current.filter((job) => job.id !== id));
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('Supabase logout error:', error.message);
      }
    } catch (error) {
      console.error('Logout network error:', error);
    } finally {
      await supabase.auth.signOut({ scope: 'local' });

      setSession(null);
      setAuthorized(false);
      setJobs([]);
      setActivePage('dashboard');
    }
  };

  const currentPage =
    pageDetails[activePage] || pageDetails.dashboard;

  const handleEditJob = (job) => {
    setEditingJob(job);
    setActivePage('post-job');
  };

  const handleCancelJob = () => {
    setEditingJob(null);
    setActivePage('jobs');
  };

  // Initial authentication loading
  if (authLoading || (session && roleLoading)) {
    return (
      <div className="recruiter-auth-page">
        <div className="recruiter-auth-card">
          <h1>SMART HIRE</h1>
          <p>Checking your account...</p>
        </div>
      </div>
    );
  }

  // Only authenticated recruiters can access dashboard
  if (!session || !authorized) {
    return <RecruiterLogin />;
  }

  return (
    <div className="recruiter-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => {
          setEditingJob(null);
          setActivePage(page);
        }}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />

      <main className="recruiter-main">
        <Header
          title={
            activePage === 'post-job' && editingJob
              ? 'Edit Job'
              : currentPage.title
          }
          subtitle={
            activePage === 'post-job' && editingJob
              ? 'Update your job details'
              : currentPage.subtitle
          }
          setOpen={setSidebarOpen}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '0 24px 12px'
          }}
        >
          <button
            onClick={handleLogout}
            style={{
              padding: '9px 18px',
              border: '1px solid #dbe2ea',
              borderRadius: '8px',
              background: '#fff',
              color: '#334155',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Logout
          </button>
        </div>

        {activePage === 'dashboard' ? (
          <RecruiterDashboard
            jobs={jobs}
            onPostJob={() => {
              setEditingJob(null);
              setActivePage('post-job');
            }}
            onViewApplicants={(page) =>
              setActivePage(
                page === 'jobs' ? 'jobs' : 'applicants'
              )
            }
          />
        ) : activePage === 'jobs' ? (
          jobsLoading ? (
            <div className="dashboard-content">
              <div className="content-card">
                <p>Loading jobs...</p>
              </div>
            </div>
          ) : (
            <ManageJobs
              jobs={jobs}
              setJobs={setJobs}
              onPostJob={() => {
                setEditingJob(null);
                setActivePage('post-job');
              }}
              onEditJob={handleEditJob}
              onToggleJobStatus={handleToggleJobStatus}
              onDeleteJob={handleDeleteJob}
            />
          )
        ) : activePage === 'post-job' ? (
          <PostJob
            key={editingJob?.id || 'new-job'}
            initialData={editingJob}
            onPublish={handleSaveJob}
            onCancel={handleCancelJob}
          />
        ) : activePage === 'applicants' ? (
          <Applicants />
        ) : activePage === 'interviews' ? (
          <Interviews />
        ) : activePage === 'company' ? (
          <CompanyProfile />
        ) : (
          <div className="dashboard-content">
            <div className="content-card">
              <h3>{currentPage.title}</h3>
              <p>This section will be developed next.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
