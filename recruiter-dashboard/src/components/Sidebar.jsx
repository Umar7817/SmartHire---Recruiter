
import {
  LayoutDashboard,
  BriefcaseBusiness,
  PlusCircle,
  Users,
  Building2,
  CalendarCheck,
  Settings,
  LogOut,
  X,
  Sparkles,
  ClipboardList,
  Activity
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
  { name: 'Manage Jobs', icon: BriefcaseBusiness, page: 'jobs' },
  { name: 'Post a Job', icon: PlusCircle, page: 'post-job' },
  { name: 'Applicants', icon: Users, page: 'applicants' },
  { name: 'Top 5 Candidates', icon: Sparkles, page: 'top-candidates' },
  { name: 'Assessments', icon: ClipboardList, page: 'assessments' },
  { name: 'Assessment Logs', icon: Activity, page: 'assessment-logs' },
  { name: 'Interview Scheduling', icon: CalendarCheck, page: 'interviews' },
  { name: 'Company Profile', icon: Building2, page: 'company' }
];

export default function Sidebar({
  activePage,
  setActivePage,
  open,
  setOpen
}) {
  return (
    <aside className={`recruiter-sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>

        <div>
          <h2>SMART HIRE</h2>
          <span>Recruiter Portal</span>
        </div>

        <button
          className="sidebar-close"
          onClick={() => setOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="sidebar-section-label">
        WORKSPACE
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.page}
              className={`sidebar-link ${
                activePage === item.page ? 'active' : ''
              }`}
              onClick={() => {
                setActivePage(item.page);
                setOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <button className="sidebar-link logout-link">
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        <div className="sidebar-footer">
          <div className="footer-avatar">AC</div>

          <div>
            <strong>Admin User</strong>
            <span>Recruiter Account</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
