import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Factory,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  Truck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';

const ROLE_OPTIONS = [
  { id: 'Manufacturer', icon: Factory, desc: 'Register new products & mint QR verification passports' },
  { id: 'Distributor', icon: Truck, desc: 'Create shipments & record logistics transit checkpoints' },
  { id: 'Customer', icon: UserCheck, desc: 'Verify product authenticity & inspect supply chain history' },
];

const DEMO_ACCOUNTS = [
  { role: 'Manufacturer', email: 'manufacturer@tracechain.io', password: 'Password123!' },
  { role: 'Distributor', email: 'distributor@tracechain.io', password: 'Password123!' },
  { role: 'Customer', email: 'customer@tracechain.io', password: 'Password123!' },
];

export default function LoginPage() {
  const { user, loginWithApi, registerWithApi, logoutUser } = useTraceChain();
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('Manufacturer');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginWithApi({ email, password });
      } else {
        await registerWithApi({ name, email, password, role, organization });
      }
      navigate('/explore');
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demo) => {
    setAuthMode('login');
    setEmail(demo.email);
    setPassword(demo.password);
    setErrorMsg('');
  };

  return (
    <div className="tc-page">
      <div className="tc-container" style={{ maxWidth: 840 }}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass-panel"
          style={{ padding: 'clamp(24px, 4vw, 40px)' }}
        >
          <div className="tc-pill" style={{ marginBottom: 14 }}>
            <KeyRound size={14} />
            <span>JWT Role-Based Authentication</span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>
            {authMode === 'login' ? 'Sign In to TRACECHAIN' : 'Create TRACECHAIN Account'}
          </h1>
          <p style={{ color: '#94A3B8', marginTop: 8 }}>
            Authenticate with MongoDB + bcrypt + JWT to register products as a Manufacturer, manage
            shipments as a Distributor, or verify products as a Customer.
          </p>

          {user && (
            <div
              className="glass-card"
              style={{
                marginTop: 22,
                padding: 18,
                borderColor: 'rgba(0, 255, 163, 0.4)',
                background: 'rgba(0, 255, 163, 0.06)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#00FFA3', fontWeight: 700 }}>
                  <CheckCircle2 size={17} />
                  <span>
                    Signed in as {user.role} — {user.organization || user.name}
                  </span>
                </div>
                <div className="mono" style={{ fontSize: '0.8rem', color: '#00D1FF', marginTop: 4 }}>
                  {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={logoutUser}
                className="btn-ghost"
                style={{ color: '#FF4D6D', borderColor: 'rgba(255,77,109,0.35)' }}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Auth Mode Switcher */}
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={authMode === 'login' ? 'btn-neon' : 'btn-ghost'}
              style={{ padding: '10px 18px', fontSize: '0.88rem' }}
            >
              <ShieldCheck size={16} />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMsg('');
              }}
              className={authMode === 'register' ? 'btn-neon' : 'btn-ghost'}
              style={{ padding: '10px 18px', fontSize: '0.88rem' }}
            >
              <UserPlus size={16} />
              <span>Register Account</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
            {authMode === 'register' && (
              <>
                <div className="tc-label">Select Role</div>
                <div className="grid-3" style={{ gap: 12, marginBottom: 20 }}>
                  {ROLE_OPTIONS.map((item) => {
                    const Icon = item.icon;
                    const active = role === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        style={{
                          textAlign: 'left',
                          padding: 14,
                          borderRadius: 14,
                          border: active
                            ? '1px solid rgba(0, 255, 163, 0.6)'
                            : '1px solid rgba(255, 255, 255, 0.08)',
                          background: active ? 'rgba(0, 255, 163, 0.1)' : 'rgba(255,255,255,0.025)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Icon size={17} color={active ? '#00FFA3' : '#94A3B8'} />
                          <span style={{ fontWeight: 700, color: active ? '#00FFA3' : '#F8FAFC' }}>
                            {item.id}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.77rem', color: '#94A3B8', lineHeight: 1.45 }}>
                          {item.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
                  <div>
                    <label htmlFor="auth-name" className="tc-label">Full Name *</label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Elena Vance"
                      className="tc-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-org" className="tc-label">Organization</label>
                    <input
                      id="auth-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g., NovaSilicon Foundry"
                      className="tc-input"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid-2" style={{ gap: 16 }}>
              <div>
                <label htmlFor="auth-email" className="tc-label">Email Address *</label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="tc-input"
                />
              </div>
              <div>
                <label htmlFor="auth-password" className="tc-label">Password *</label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="tc-input"
                />
              </div>
            </div>

            {errorMsg && (
              <div
                style={{
                  marginTop: 16,
                  padding: '11px 14px',
                  borderRadius: 10,
                  background: 'rgba(255, 77, 109, 0.12)',
                  border: '1px solid rgba(255, 77, 109, 0.38)',
                  color: '#FF4D6D',
                  fontSize: '0.88rem',
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <button type="submit" disabled={submitting} className="btn-neon">
                {submitting ? (
                  <>
                    <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    <span>{authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Seeded Demo Quick Fill */}
          <div
            style={{
              marginTop: 26,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginBottom: 10 }}>
              Seeded Demo Accounts (Password: <code className="mono" style={{ color: '#00FFA3' }}>Password123!</code>):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="btn-ghost"
                  style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                >
                  <span>Fill {demo.role}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
