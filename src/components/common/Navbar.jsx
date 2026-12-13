import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, ShieldCheck, UserCheck, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useTraceChain } from '../../context/TraceChainContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore Products' },
  { to: '/track', label: 'Track Shipment' },
  { to: '/verify', label: 'Verify Product' },
  { to: '/explorer', label: 'Explorer' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useTraceChain();
  const navigate = useNavigate();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        width: '100%',
        background: 'rgba(8, 11, 16, 0.76)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div
        className="tc-container"
        style={{
          height: 74,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <Link to="/" onClick={() => setMobileOpen(false)} aria-label="TraceChain Home">
          <BrandLogo size={34} />
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="tc-desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={({ isActive }) => ({
                padding: '8px 13px',
                borderRadius: 10,
                fontSize: '0.88rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#00FFA3' : '#CBD5E1',
                background: isActive ? 'rgba(0, 255, 163, 0.09)' : 'transparent',
                border: isActive
                  ? '1px solid rgba(0, 255, 163, 0.25)'
                  : '1px solid transparent',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right Actions */}
        <div
          className="tc-desktop-actions"
          style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}
        >
          <Link
            to="/login"
            className="btn-ghost"
            style={{
              padding: '9px 15px',
              borderColor: user ? 'rgba(0, 209, 255, 0.4)' : 'rgba(255,255,255,0.1)',
              color: user ? '#00D1FF' : '#E2E8F0',
            }}
          >
            {user ? <UserCheck size={16} /> : <ShieldCheck size={16} />}
            <span>{user ? user.role : 'Login'}</span>
          </Link>

          <button
            type="button"
            onClick={() => navigate('/register')}
            className="btn-neon"
            style={{ padding: '10px 18px', fontSize: '0.88rem' }}
          >
            <span>Get Started</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="tc-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          style={{
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            width: 42,
            height: 42,
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.04)',
            color: '#F8FAFC',
            cursor: 'pointer',
          }}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Responsive CSS for Navbar */}
      <style>{`
        @media (max-width: 1080px) {
          .tc-desktop-nav,
          .tc-desktop-actions {
            display: none !important;
          }
          .tc-mobile-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            style={{
              overflow: 'hidden',
              background: 'rgba(8, 11, 16, 0.96)',
              borderBottom: '1px solid rgba(0, 255, 163, 0.18)',
            }}
          >
            <div
              className="tc-container"
              style={{
                paddingTop: 14,
                paddingBottom: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMobileOpen(false)}
                  style={({ isActive }) => ({
                    padding: '12px 14px',
                    borderRadius: 10,
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: isActive ? '#00FFA3' : '#E2E8F0',
                    background: isActive ? 'rgba(0, 255, 163, 0.09)' : 'rgba(255,255,255,0.02)',
                    border: isActive
                      ? '1px solid rgba(0, 255, 163, 0.3)'
                      : '1px solid rgba(255,255,255,0.05)',
                  })}
                >
                  {link.label}
                </NavLink>
              ))}

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline-neon"
                  style={{ flex: 1, padding: '11px 14px' }}
                >
                  {user ? `${user.role} Node` : 'Login'}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-neon"
                  style={{ flex: 1, padding: '11px 14px' }}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
