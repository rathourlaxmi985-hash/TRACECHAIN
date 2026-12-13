import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Cpu,
  Factory,
  Globe2,
  Mail,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import NetworkNodes3D from '../components/three/NetworkNodes3D';

const ROLES = [
  {
    icon: Factory,
    title: 'Manufacturers',
    desc: 'Mint unique Product IDs and tamper-evident QR codes at factory origin with batch metadata.',
    color: '#00FFA3',
  },
  {
    icon: Truck,
    title: 'Distributors & Logistics',
    desc: 'Sign automated warehouse receipt and freight dispatch checkpoints along global corridors.',
    color: '#00D1FF',
  },
  {
    icon: Building2,
    title: 'Retailers',
    desc: 'Verify upstream provenance before accepting inventory into retail custody or flagship shelves.',
    color: '#00FFA3',
  },
  {
    icon: UserCheck,
    title: 'End Customers',
    desc: 'Scan any product QR code in seconds to inspect its complete journey and confirm authenticity.',
    color: '#00D1FF',
  },
];

export default function AboutPage() {
  return (
    <div className="tc-page">
      <div className="tc-container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ maxWidth: 780, marginBottom: 36 }}
        >
          <div className="tc-pill" style={{ marginBottom: 14 }}>
            <Globe2 size={14} />
            <span>About TRACECHAIN</span>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)', lineHeight: 1.12 }}>
            Rebuilding Global Supply Chain Trust with Verifiable Provenance
          </h1>
          <p style={{ color: '#94A3B8', marginTop: 14, fontSize: '1.02rem', lineHeight: 1.75 }}>
            Counterfeit components, opaque logistics handoffs, and fragmented audit trails cost
            global industries billions annually. TRACECHAIN unifies manufacturers, carriers,
            retailers, and consumers on a single cryptographic timeline.
          </p>
        </motion.div>

        {/* Architecture + 3D Mesh */}
        <div className="glass-panel" style={{ padding: 'clamp(22px, 3vw, 38px)', marginBottom: 36 }}>
          <div className="tc-about-grid">
            <div>
              <div className="tc-pill tc-pill-blue" style={{ marginBottom: 12 }}>
                <Cpu size={14} />
                <span>Smart Contract Ready Architecture</span>
              </div>
              <h2 style={{ fontSize: '1.65rem' }}>How Our Web3 Pipeline Operates</h2>
              <p style={{ color: '#94A3B8', marginTop: 12, lineHeight: 1.7 }}>
                This full-stack platform persists products, shipments, JWT-authenticated users, and
                immutable history records in{' '}
                <code className="mono" style={{ color: '#00FFA3' }}>MongoDB</code> via Node.js and
                Express.js, with SHA-256 integrity digests computed for every checkpoint.
              </p>
              <p style={{ color: '#94A3B8', marginTop: 12, lineHeight: 1.7 }}>
                Our <code className="mono" style={{ color: '#00D1FF' }}>blockchainAdapter</code>{' '}
                layer mirrors Solidity ABI methods (`registerProduct`, `recordCheckpoint`,
                `verifyProduct`) so connecting Ethers.js to Ethereum, Polygon, or Base is a clean
                drop-in upgrade.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
                <Link to="/register" className="btn-neon" style={{ padding: '11px 20px' }}>
                  <span>Try Registration</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/explorer" className="btn-outline-neon" style={{ padding: '11px 20px' }}>
                  <span>Inspect Explorer</span>
                </Link>
              </div>
            </div>

            <div className="glass-card" style={{ padding: 14, background: 'rgba(6, 10, 16, 0.7)' }}>
              <NetworkNodes3D height={300} />
            </div>
          </div>
        </div>

        {/* Stakeholder Roles */}
        <h2 style={{ fontSize: '1.65rem', marginBottom: 20 }}>Built for Every Supply Chain Role</h2>
        <div className="grid-4" style={{ marginBottom: 42 }}>
          {ROLES.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="glass-card glass-card-hover" style={{ padding: 22 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: `${r.color}18`,
                    border: `1px solid ${r.color}44`,
                    color: r.color,
                    marginBottom: 14,
                  }}
                >
                  <Icon size={21} />
                </div>
                <h3 style={{ fontSize: '1.08rem' }}>{r.title}</h3>
                <p style={{ fontSize: '0.86rem', color: '#94A3B8', marginTop: 8, lineHeight: 1.6 }}>
                  {r.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Contact Card */}
        <div
          id="contact"
          className="glass-card"
          style={{
            padding: 'clamp(24px, 3vw, 34px)',
            borderColor: 'rgba(0, 255, 163, 0.3)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#00FFA3', fontWeight: 700, fontSize: '0.85rem' }}>
              <ShieldCheck size={16} />
              <span>Enterprise & Hackathon Inquiries</span>
            </div>
            <h3 style={{ fontSize: '1.4rem', marginTop: 6 }}>Connect with the TRACECHAIN Team</h3>
            <p style={{ color: '#94A3B8', marginTop: 6, fontSize: '0.9rem' }}>
              Interested in piloting Solidity smart contracts, NFC tags, or ERP webhook bridges?
            </p>
          </div>
          <a
            href="mailto:protocol@tracechain.io"
            className="btn-neon"
            style={{ padding: '12px 22px' }}
          >
            <Mail size={17} />
            <span>protocol@tracechain.io</span>
          </a>
        </div>
      </div>

      <style>{`
        .tc-about-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 28px;
          align-items: center;
        }
        @media (max-width: 900px) {
          .tc-about-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
