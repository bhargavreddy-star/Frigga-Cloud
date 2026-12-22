import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

const Navbar = ({ title, subtitle, onMenuClick }) => {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="navbar-title">{title}</h1>
          {subtitle && <p className="navbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="navbar-actions">
        <Link to="/applications/new" className="btn btn-primary btn-sm">
          <Plus size={16} />
          <span>Add Application</span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
