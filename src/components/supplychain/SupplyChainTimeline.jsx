import { motion } from 'framer-motion';
import {
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  Hash,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
  UserCheck,
  Warehouse,
} from 'lucide-react';
import { formatShortHash } from '../../services/blockchainAdapter';
import { useTraceChain } from '../../context/TraceChainContext';

const STAGE_ICONS = [
  PackageCheck, // 1. Product Manufactured
  ShieldCheck,  // 2. Quality Inspection Completed
  Warehouse,    // 3. Product Received at Warehouse
  Truck,        // 4. Shipment Dispatched
  Building2,    // 5. Product Reached Retailer
  UserCheck,    // 6. Product Delivered to Customer
];

function formatDateTime(iso) {
  if (!iso) return 'Awaiting Checkpoint';
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function SupplyChainTimeline({ timeline = [] }) {
  const { notify } = useTraceChain();

  const copyHash = async (hash) => {
    if (!hash) return;
    try {
      await navigator.clipboard.writeText(hash);
      notify('info', 'Transaction Hash Copied', formatShortHash(hash, 12, 8));
    } catch {
      notify('error', 'Clipboard Blocked', 'Unable to copy hash.');
    }
  };

  return (
    <div style={{ position: 'relative', paddingLeft: 18 }}>
      {timeline.map((stage, idx) => {
        const Icon = STAGE_ICONS[idx] || CheckCircle2;
        const isDone = stage.verified;
        const isNext = !isDone && stage.status === 'Pending';
        const isLast = idx === timeline.length - 1;
        const nextStageDone = !isLast && timeline[idx + 1]?.verified;

        return (
          <motion.div
            key={stage.key || idx}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            style={{
              position: 'relative',
              paddingLeft: 34,
              paddingBottom: isLast ? 0 : 24,
            }}
          >
            {/* Connecting Vertical Line */}
            {!isLast && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 11,
                  top: 30,
                  bottom: 0,
                  width: 2,
                  background: isDone && nextStageDone
                    ? 'linear-gradient(180deg, #00FFA3 0%, #00D1FF 100%)'
                    : isDone
                    ? 'linear-gradient(180deg, #00FFA3 0%, rgba(0, 209, 255, 0.22) 100%)'
                    : 'rgba(255, 255, 255, 0.08)',
                  boxShadow: isDone && nextStageDone ? '0 0 12px rgba(0, 255, 163, 0.45)' : 'none',
                }}
              />
            )}

            {/* Animated Stage Node */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 4,
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                background: isDone
                  ? 'linear-gradient(135deg, #00FFA3, #00D1FF)'
                  : isNext
                  ? 'rgba(0, 209, 255, 0.16)'
                  : 'rgba(15, 23, 42, 0.9)',
                border: isDone
                  ? '2px solid #00FFA3'
                  : isNext
                  ? '2px solid #00D1FF'
                  : '2px solid rgba(148, 163, 184, 0.28)',
                color: isDone ? '#05080D' : isNext ? '#00D1FF' : '#64748B',
                boxShadow: isDone
                  ? '0 0 18px rgba(0, 255, 163, 0.65)'
                  : isNext
                  ? '0 0 14px rgba(0, 209, 255, 0.4)'
                  : 'none',
              }}
              className={isNext ? 'animate-pulse-glow' : ''}
            >
              <Icon size={13} strokeWidth={2.5} />
            </div>

            {/* Stage Card */}
            <div
              className="glass-card"
              style={{
                padding: '16px 20px',
                borderColor: isDone
                  ? 'rgba(0, 255, 163, 0.28)'
                  : isNext
                  ? 'rgba(0, 209, 255, 0.28)'
                  : 'rgba(255, 255, 255, 0.06)',
                background: isDone
                  ? 'rgba(12, 20, 30, 0.78)'
                  : 'rgba(10, 14, 22, 0.45)',
                opacity: isDone || isNext ? 1 : 0.65,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: isDone ? 'rgba(0,255,163,0.12)' : 'rgba(255,255,255,0.05)',
                      color: isDone ? '#00FFA3' : '#94A3B8',
                      fontWeight: 600,
                    }}
                  >
                    STAGE 0{stage.stageIndex}
                  </span>
                  <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{stage.title}</h4>
                </div>

                <span
                  className={`status-badge ${
                    isDone
                      ? 'status-verified'
                      : isNext
                      ? 'status-transit'
                      : 'status-manufacturing'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 size={13} />
                      <span>Verified On-Ledger</span>
                    </>
                  ) : (
                    <>
                      <Clock size={13} />
                      <span>{stage.status}</span>
                    </>
                  )}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: 12,
                  fontSize: '0.84rem',
                  color: '#94A3B8',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Clock size={14} color={isDone ? '#00FFA3' : '#64748B'} />
                  <span>{formatDateTime(stage.timestamp)}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <MapPin size={14} color={isDone ? '#00D1FF' : '#64748B'} />
                  <span style={{ color: isDone ? '#E2E8F0' : '#64748B' }}>{stage.location}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <UserCheck size={14} color={isDone ? '#00FFA3' : '#64748B'} />
                  <span>{stage.actor}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Hash size={14} color={isDone ? '#00D1FF' : '#64748B'} />
                  {stage.txHash ? (
                    <button
                      type="button"
                      onClick={() => copyHash(stage.txHash)}
                      title="Copy On-Chain Transaction Hash"
                      className="mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: 'rgba(0, 209, 255, 0.08)',
                        border: '1px solid rgba(0, 209, 255, 0.25)',
                        color: '#00D1FF',
                        borderRadius: 6,
                        padding: '2px 8px',
                        fontSize: '0.77rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{formatShortHash(stage.txHash, 8, 6)}</span>
                      <Copy size={11} />
                    </button>
                  ) : stage.recordDigest ? (
                    <button
                      type="button"
                      onClick={() => copyHash(stage.recordDigest)}
                      title="Off-Chain SHA-256 Record Digest (On-Chain Tx Pending)"
                      className="mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: 'rgba(0, 255, 163, 0.07)',
                        border: '1px solid rgba(0, 255, 163, 0.22)',
                        color: '#00FFA3',
                        borderRadius: 6,
                        padding: '2px 8px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span>SHA: {formatShortHash(stage.recordDigest, 7, 5)}</span>
                      <Copy size={11} />
                    </button>
                  ) : (
                    <span className="mono" style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Awaiting Checkpoint
                    </span>
                  )}
                </div>
              </div>
              {stage.notes && (
                <div style={{ marginTop: 10, fontSize: '0.8rem', color: '#CBD5E1' }}>
                  {stage.notes}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
