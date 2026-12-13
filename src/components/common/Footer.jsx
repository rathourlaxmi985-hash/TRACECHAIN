import { Link } from 'react-router-dom';
import { Cpu, Globe, Mail, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';

const CURRENT_YEAR = new Date().getFullYear();

function GithubIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function XIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4l16 16" />
      <path d="M20 4L4 20" />
    </svg>
  );
}

function LinkedinIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 2,
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(6, 9, 14, 0.92)',
        backdropFilter: 'blur(16px)',
        paddingTop: 56,
        paddingBottom: 32,
      }}
    >
      <div className="tc-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 36,
            paddingBottom: 42,
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {/* Brand Column */}
          <div style={{ maxWidth: 320 }}>
            <Link to="/" aria-label="TraceChain Home">
              <BrandLogo size={32} />
            </Link>
            <p
              style={{
                marginTop: 14,
                fontSize: '0.94rem',
                fontWeight: 600,
                color: '#00FFA3',
              }}
            >
              "Transparency You Can Trust. Powered by Blockchain."
            </p>
            <p style={{ marginTop: 10, fontSize: '0.86rem', color: '#94A3B8', lineHeight: 1.65 }}>
              End-to-end cryptographic provenance for manufacturers, logistics operators, retailers,
              and global consumers.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              {[
                { icon: GithubIcon, label: 'GitHub', href: '#github' },
                { icon: XIcon, label: 'X / Twitter', href: '#twitter' },
                { icon: LinkedinIcon, label: 'LinkedIn', href: '#linkedin' },
                { icon: Globe, label: 'Protocol Network', href: '/explorer' },
              ].map((social) => {
                const Icon = social.icon;
                const isInternal = social.href.startsWith('/');
                return isInternal ? (
                  <Link
                    key={social.label}
                    to={social.href}
                    aria-label={social.label}
                    className="btn-ghost"
                    style={{ padding: 9, borderRadius: 10 }}
                  >
                    <Icon size={17} />
                  </Link>
                ) : (
                  <a
                    key={social.label}
                    href={social.href}
                    onClick={(e) => e.preventDefault()}
                    aria-label={social.label}
                    title={`${social.label} (TRACECHAIN)`}
                    className="btn-ghost"
                    style={{ padding: 9, borderRadius: 10 }}
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: 14, color: '#F8FAFC' }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#94A3B8' }}>
              <Link to="/about">About Us</Link>
              <Link to="/#features">Features</Link>
              <Link to="/explore">Product Tracking</Link>
              <Link to="/verify">QR Verification</Link>
            </div>
          </div>

          {/* Protocol Tools */}
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: 14, color: '#F8FAFC' }}>Protocol Tools</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#94A3B8' }}>
              <Link to="/register">Register Product</Link>
              <Link to="/track">Live Shipment Tracker</Link>
              <Link to="/explorer">Transaction Explorer</Link>
              <Link to="/login">Node / Wallet Login</Link>
            </div>
          </div>

          {/* Contact & Architecture */}
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: 14, color: '#F8FAFC' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: '0.86rem', color: '#94A3B8' }}>
              <Link to="/about#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} color="#00FFA3" />
                <span>protocol@tracechain.io</span>
              </Link>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={15} color="#00D1FF" />
                <span>ISO & GS1 Traceability Ready</span>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Cpu size={15} color="#00FFA3" />
                <span>EVM / Solidity + Ethers.js Ready</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 22,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.8rem',
            color: '#64748B',
          }}
        >
          <span>© {CURRENT_YEAR} TRACECHAIN Protocol. All rights reserved.</span>
          <span className="mono" style={{ color: '#94A3B8' }}>
            Full-Stack Node.js + MongoDB Backend • Ready for Solidity Smart Contract Integration
          </span>
        </div>
      </div>
    </footer>
  );
}
