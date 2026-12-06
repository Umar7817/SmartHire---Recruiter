
import { Bell, Search, Menu, ChevronDown } from 'lucide-react';

export default function Header({ title, subtitle, setOpen }) {
  return (
    <header className="recruiter-header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={() => setOpen(true)}>
          <Menu size={22} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-search">
          <Search size={18} />
          <input type="search" placeholder="Search anything..." />
          <span>⌘ K</span>
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-profile">
          <div className="profile-avatar">AC</div>
          <div className="profile-details">
            <strong>Admin User</strong>
            <span>Recruiter</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}
