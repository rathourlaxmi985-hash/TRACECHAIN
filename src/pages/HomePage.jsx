import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Cpu,
  Globe2,
  Layers,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import Globe3D from '../components/three/Globe3D';
import NetworkNodes3D from '../components/three/NetworkNodes3D';
import TiltCard from '../components/common/TiltCard';
import { useTraceChain } from '../context/TraceChainContext';
import { formatShortHash } from '../services/blockchainAdapter';

const FEATURES = [
  {
    icon: QrCode,
    title: 'Cryptographic QR Passports',
    desc: 'Every registered item receives a tamper-evident QR code bound to a unique Product ID and genesis hash.',
    accent: '#00FFA3',
  },
  {
    icon: Globe2,
    title: 'Global Telemetry Routing',
    desc: 'Real-time visibility across factories, QA labs, bonded warehouses, maritime carriers, and retail flagships.',
    accent: '#00D1FF',
  },
  {
    icon: Lock,
    title: 'Anti-Counterfeit Consensus',
    desc: 'Instant verification checks product provenance against immutable ledger checkpoints to expose clones.',
    accent: '#00FFA3',
  },
  {
    icon: Layers,
    title: 'EVM Smart Contract Ready',
    desc: 'Architected with clean Solidity-compatible payloads and Ethers.js hooks for seamless mainnet deployment.',
    accent: '#00D1FF',
  },
];

export default function HomePage() {
  const { products, heroStats } = useTraceChain();
  const featuredProducts = products.slice(0, 3);

  const statItems = [
    {
      label: 'Products Registered',
      value: heroStats.registered.toLocaleString(),
      icon: Boxes,
      color: '#00FFA3',
    },
    {
      label: 'Ledger History Events',
      value: heroStats.verifiedTransactions.toLocaleString(),
      icon: ShieldCheck,
      color: '#00D1FF',
    },
    {
      label: 'Shipments in Transit',
      value: heroStats.inTransit.toLocaleString(),
      icon: Truck,
      color: '#00FFA3',
    },
    {
      label: 'Total Shipments',
      value: heroStats.shipments.toLocaleString(),
      icon: Activity,
      color: '#00D1FF',
    },
  ];

  return (
    <div style={{ position: 'relative', zIndex: 2 }}>
      {/* HERO SECTION */}
      <section style={{ paddingTop: 42, paddingBottom: 48 }}>
        <div className="tc-container">
          <div className="tc-hero-grid">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="tc-pill" style={{ marginBottom: 22 }}>
                <Sparkles size={14} />
                <span>Web3 Supply Chain Provenance Protocol</span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(2.45rem, 5vw, 4.1rem)',
                  lineHeight: 1.05,
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                }}
              >
                <span style={{ display: 'block', color: '#F8FAFC' }}>TRACK EVERY PRODUCT.</span>
                <span className="text-gradient-neon" style={{ display: 'block', marginTop: 6 }}>
                  TRUST EVERY JOURNEY.
                </span>
              </h1>

              <p
                style={{
                  marginTop: 22,
                  fontSize: 'clamp(1rem, 1.4vw, 1.16rem)',
                  color: '#94A3B8',
                  maxWidth: 560,
                  lineHeight: 1.7,
                }}
              >
                Experience complete supply chain transparency with blockchain-powered product
                verification. Follow every checkpoint from raw fabrication to final customer custody.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 14,
                  marginTop: 32,
                }}
              >
                <Link to="/explore" className="btn-neon">
                  <span>Explore Products</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/verify" className="btn-outline-neon">
                  <QrCode size={18} color="#00FFA3" />
                  <span>Verify Authenticity</span>
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 20,
                  marginTop: 30,
                  fontSize: '0.84rem',
                  color: '#94A3B8',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <CheckCircle2 size={15} color="#00FFA3" />
                  <span>Instant QR Provenance</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <CheckCircle2 size={15} color="#00D1FF" />
                  <span>6-Stage Custody Audit</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <CheckCircle2 size={15} color="#00FFA3" />
                  <span>EVM Smart Contract Ready</span>
                </span>
              </div>
            </motion.div>

            {/* Right 3D Globe */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              style={{ position: 'relative' }}
            >
              <div
                className="glass-panel"
                style={{
                  position: 'relative',
                  height: 490,
                  overflow: 'hidden',
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(0, 255, 163, 0.08), rgba(8, 11, 16, 0.9) 70%)',
                }}
              >
                <Globe3D />

                {/* Floating HUD Overlays */}
                <div
                  className="glass-card animate-float"
                  style={{
                    position: 'absolute',
                    top: 18,
                    left: 18,
                    padding: '10px 14px',
                    borderRadius: 12,
                    borderColor: 'rgba(0, 255, 163, 0.35)',
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: '#94A3B8', textTransform: 'uppercase' }}>
                    Live Consensus Mesh
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: '#00FFA3',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      marginTop: 2,
                    }}
                  >
                    <span
                      className="animate-pulse-glow"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#00FFA3',
                        display: 'inline-block',
                      }}
                    />
                    <span>12 GLOBAL CORRIDORS ACTIVE</span>
                  </div>
                </div>

                <div
                  className="glass-card"
                  style={{
                    position: 'absolute',
                    bottom: 18,
                    right: 18,
                    padding: '10px 14px',
                    borderRadius: 12,
                    borderColor: 'rgba(0, 209, 255, 0.35)',
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>Interactive 3D Globe</div>
                  <div className="mono" style={{ fontSize: '0.78rem', color: '#00D1FF', fontWeight: 600 }}>
                    Drag to inspect routes
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* HERO STATISTICS */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="grid-4"
            style={{ marginTop: 42 }}
          >
            {statItems.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="glass-card glass-card-hover"
                  style={{
                    padding: '22px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      display: 'grid',
                      placeItems: 'center',
                      background: `${stat.color}18`,
                      border: `1px solid ${stat.color}44`,
                      color: stat.color,
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.75rem',
                        fontWeight: 700,
                        lineHeight: 1.1,
                      }}
                    >
                      {stat.value}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#94A3B8', marginTop: 4 }}>
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FLOATING 3D PRODUCT CARDS SHOWCASE */}
      <section style={{ padding: '58px 0' }}>
        <div className="tc-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 16,
              marginBottom: 32,
            }}
          >
            <div>
              <div className="tc-pill tc-pill-blue" style={{ marginBottom: 12 }}>
                <Boxes size={14} />
                <span>Live Tracked Assets</span>
              </div>
              <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 700 }}>
                Floating 3D Digital Product Passports
              </h2>
            </div>
            <Link to="/explore" className="btn-outline-neon" style={{ padding: '10px 18px', fontSize: '0.88rem' }}>
              <span>View Full Dashboard</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {featuredProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
              >
                <TiltCard style={{ padding: 20, height: '100%' }} intensity={9}>
                  <div
                    style={{
                      borderRadius: 14,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.08)',
                      marginBottom: 16,
                      position: 'relative',
                    }}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: '100%', height: 185, objectFit: 'cover', display: 'block' }}
                    />
                    <span
                      className={`status-badge ${
                        product.status === 'Delivered'
                          ? 'status-delivered'
                          : product.status === 'In Transit'
                          ? 'status-transit'
                          : 'status-manufacturing'
                      }`}
                      style={{ position: 'absolute', top: 12, right: 12, backdropFilter: 'blur(10px)' }}
                    >
                      {product.status}
                    </span>
                  </div>

                  <div className="mono" style={{ fontSize: '0.76rem', color: '#00FFA3', fontWeight: 600 }}>
                    {product.id}
                  </div>
                  <h3 style={{ fontSize: '1.14rem', marginTop: 6, marginBottom: 6 }}>{product.name}</h3>
                  <p style={{ fontSize: '0.86rem', color: '#94A3B8', marginBottom: 14 }}>
                    {product.manufacturer} • {product.currentLocation}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 14,
                      borderTop: '1px solid rgba(255,255,255,0.07)',
                      gap: 10,
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.75rem', color: '#00D1FF' }}>
                      {product.blockchainTransactionHash
                        ? `TX: ${formatShortHash(product.blockchainTransactionHash, 6, 5)}`
                        : `SHA: ${formatShortHash(product.integrityHash, 6, 5)}`}
                    </span>
                    <Link
                      to={`/product/${encodeURIComponent(product.id)}`}
                      className="btn-ghost"
                      style={{ padding: '7px 12px', fontSize: '0.8rem', color: '#00FFA3' }}
                    >
                      <span>Inspect</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCKCHAIN NETWORK NODES & FEATURES */}
      <section id="features" style={{ padding: '62px 0' }}>
        <div className="tc-container">
          <div className="glass-panel" style={{ padding: 'clamp(24px, 4vw, 44px)' }}>
            <div className="tc-network-grid">
              <div>
                <div className="tc-pill" style={{ marginBottom: 14 }}>
                  <Cpu size={14} />
                  <span>Decentralized Verification Mesh</span>
                </div>
                <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', lineHeight: 1.15 }}>
                  Immutable Proof at Every Custody Handoff
                </h2>
                <p style={{ color: '#94A3B8', marginTop: 14, lineHeight: 1.7 }}>
                  Manufacturers mint unique product passports, QA oracles sign inspection proofs,
                  logistics hubs log transit checkpoints, and customers verify authenticity in
                  milliseconds via QR code.
                </p>

                <div className="grid-2" style={{ marginTop: 28, gap: 16 }}>
                  {FEATURES.map((feat) => {
                    const Icon = feat.icon;
                    return (
                      <div
                        key={feat.title}
                        className="glass-card"
                        style={{ padding: 18, borderColor: 'rgba(255,255,255,0.07)' }}
                      >
                        <Icon size={20} color={feat.accent} />
                        <h4 style={{ fontSize: '0.98rem', marginTop: 10 }}>{feat.title}</h4>
                        <p style={{ fontSize: '0.82rem', color: '#94A3B8', marginTop: 6, lineHeight: 1.55 }}>
                          {feat.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div
                  className="glass-card"
                  style={{
                    padding: 16,
                    borderColor: 'rgba(0, 209, 255, 0.25)',
                    background: 'rgba(6, 10, 16, 0.72)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                      padding: '0 8px',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.76rem', color: '#00FFA3' }}>
                      VALIDATOR NODE TOPOLOGY
                    </span>
                    <span className="mono" style={{ fontSize: '0.74rem', color: '#00D1FF' }}>
                      22 NODES SYNCED
                    </span>
                  </div>
                  <NetworkNodes3D height={340} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section style={{ padding: '42px 0 88px' }}>
        <div className="tc-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="glass-card"
            style={{
              padding: 'clamp(28px, 4vw, 48px)',
              borderColor: 'rgba(0, 255, 163, 0.3)',
              background:
                'linear-gradient(125deg, rgba(0, 255, 163, 0.08) 0%, rgba(13, 18, 28, 0.85) 45%, rgba(0, 209, 255, 0.09) 100%)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div style={{ maxWidth: 620 }}>
              <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}>
                Ready to Anchor Your Supply Chain on TraceChain?
              </h2>
              <p style={{ color: '#94A3B8', marginTop: 10 }}>
                Register a new product to mint its cryptographic QR code, track live shipments, or
                inspect every simulated ledger transaction in the Explorer.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/register" className="btn-neon">
                <span>Register Product</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/explorer" className="btn-outline-neon">
                <span>Open Explorer</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <style>{`
        .tc-hero-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 36px;
          align-items: center;
        }
        .tc-network-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 32px;
          align-items: center;
        }
        @media (max-width: 980px) {
          .tc-hero-grid,
          .tc-network-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
