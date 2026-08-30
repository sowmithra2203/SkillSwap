import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  var auth = useAuth();
  var navigate = useNavigate();
  var location = useLocation();

  function handleLogout() {
    auth.logout();
    navigate('/login');
  }

  var navLinks = [
    { to: '/dashboard', label: 'Browse' },
    { to: '/requests', label: 'Requests' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <nav style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '62px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      fontFamily: 'sans-serif',
    }}>
      <Link to="/dashboard" style={{ textDecoration: 'none' }}>
        <span style={{ color: '#0f172a', fontWeight: 800, fontSize: '1.2rem' }}>
          SkillSwap
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        {navLinks.map(function(link) {
          var isActive = location.pathname === link.to;

          return (
            <Link
              key={link.to}
              to={link.to}
              style={{
                color: isActive ? '#0f172a' : '#64748b',
                textDecoration: 'none',
                padding: '0.45rem 1rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: isActive ? 600 : 400,
                background: isActive ? '#f1f5f9' : 'transparent',
              }}
            >
              {link.label}
            </Link>
          );
        })}

        <div style={{
          width: '1px',
          height: '22px',
          background: '#e2e8f0',
          margin: '0 0.5rem'
        }} />

        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          background: '#0f172a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          fontWeight: 700,
          color: 'white',
        }}>
          {auth.user && auth.user.name
            ? auth.user.name[0].toUpperCase()
            : 'U'}
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: 'white',
            color: '#ef4444',
            border: '1px solid #fecaca',
            padding: '0.45rem 1rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 500,
            marginLeft: '0.25rem',
            fontFamily: 'sans-serif',
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}