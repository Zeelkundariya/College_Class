import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Home, Library, User, LogOut } from 'lucide-react';
import useAuthStore from '../store/authStore';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { user, logout } = useAuthStore();

  // Don't show navbar on auth pages
  if (currentPath === '/login' || currentPath === '/signup') {
    return null;
  }

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <Home size={18} /> },
    { name: 'Subjects', path: '/subjects', icon: <Library size={18} /> },
    { name: 'My Learning', path: '/learning', icon: <BookOpen size={18} /> },
    { name: 'Profile', path: '/profile', icon: <User size={18} /> },
  ];

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-logo">
          <div className="logo-icon"></div>
          <span className="text-gradient font-bold">EduDesk</span>
        </Link>
        
        <div className="navbar-links">
          {navItems.map((item) => (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`nav-link ${currentPath.includes(item.path) ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
        
        <div className="navbar-actions">
          {user ? (
            <div className="flex items-center gap-4" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Hi, <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong>
              </span>
              <button onClick={() => logout()} className="nav-link logout" style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-link">
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
