import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Blocks,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';
import {
  TRACECHAIN_CONTRACT_ABI_PREVIEW,
  TRACECHAIN_NETWORK_INFO,
  formatShortHash,
} from '../services/blockchainAdapter';

const STATUS_TYPES = [
  'ALL',
  'Manufacturing',
  'Quality Inspection',
  'In Warehouse',
  'In Transit',
  'At Retailer',
  'Delivered',
];

export default function ExplorerPage() {
  const { transactions, backendStatus, notify } = useTraceChain();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedTx, setSelectedTx] = useState(null);
  const [showAbi, setShowAbi] = useState(false);

  const filteredTxs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.newStatus !== typeFilter) return false;
      if (!q) return true;
      return (
        (tx.recordDigest || '').toLowerCase().includes(q) ||
        (tx.hash || '').toLowerCase().includes(q) ||
        (tx.productId || '').toLowerCase().includes(q) ||
        (tx.newLocation || '').toLowerCase().includes(q) ||
        (tx.updatedByName || '').toLowerCase().includes(q)
      );
    });
  }, [search, transactions, typeFilter]);

  const copyValue = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      notify('info', `${label} Copied`, formatShortHash(value, 12, 8));
    } catch {
      notify('error', 'Copy Failed', 'Clipboard permission unavailable.');
    }
  };

  return (
    <div className="tc-page">
      <div className="tc-container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 16,
            marginBottom: 26,
          }}
        >
          <div>
            <div className="tc-pill tc-pill-blue" style={{ marginBottom: 12 }}>
              <Blocks size={14} />
              <span>Immutable History Audit Log</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)' }}>
              Supply Chain Ledger Explorer
            </h1>
            <p style={{ color: '#94A3B8', marginTop: 8, maxWidth: 680 }}>
              Inspect append-only MongoDB ProductHistory records and SHA-256 digests. Smart contract
              anchoring is cleanly decoupled and ready for future Solidity + Ethers.js integration.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAbi((v) => !v)}
            className="btn-outline-neon"
            style={{ padding: '10px 18px', fontSize: '0.86rem' }}
          >
            <Code2 size={16} />
            <span>{showAbi ? 'Hide Smart Contract ABI' : 'Ethers.js / Solidity Ready'}</span>
          </button>
        </motion.div>

        <AnimatePresence>
          {showAbi && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: 22 }}
            >
              <div
                className="glass-card"
                style={{
                  padding: 20,
                  borderColor: 'rgba(0, 209, 255, 0.35)',
                  background: 'rgba(7, 12, 20, 0.9)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.82rem', color: '#00D1FF', fontWeight: 700 }}>
                      {TRACECHAIN_NETWORK_INFO.targetChain} • Solidity {TRACECHAIN_NETWORK_INFO.solidityVersion}
                    </div>
                    <div className="mono" style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: 4 }}>
                      Status: {TRACECHAIN_NETWORK_INFO.contractAddress}
                    </div>
                  </div>
                  <span className="status-badge status-transit">
                    DB Mode: {backendStatus.databaseMode}
                  </span>
                </div>
                <pre
                  className="mono"
                  style={{
                    margin: 0,
                    padding: 14,
                    borderRadius: 10,
                    background: 'rgba(0,0,0,0.45)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    fontSize: '0.76rem',
                    color: '#00FFA3',
                    overflowX: 'auto',
                    lineHeight: 1.65,
                  }}
                >
                  {TRACECHAIN_CONTRACT_ABI_PREVIEW.join('\n')}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid-3" style={{ marginBottom: 22 }}>
          <div className="glass-card" style={{ padding: 18 }}>
            <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Database Engine</div>
            <div style={{ fontWeight: 700, color: '#00FFA3', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={16} />
              <span>MongoDB ({backendStatus.databaseMode})</span>
            </div>
          </div>
          <div className="glass-card" style={{ padding: 18 }}>
            <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Immutable History Records</div>
            <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 4 }}>
              {transactions.length.toLocaleString()}
            </div>
          </div>
          <div className="glass-card" style={{ padding: 18 }}>
            <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Smart Contract Integration</div>
            <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 700, color: '#FFB800', marginTop: 6 }}>
              {backendStatus.blockchainIntegration}
            </div>
          </div>
        </div>

        <div
          className="glass-card"
          style={{
            padding: 16,
            marginBottom: 20,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 460 }}>
            <Search
              size={17}
              color="#64748B"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Product ID, Location, Operator, or SHA-256 Digest..."
              className="tc-input"
              style={{ paddingLeft: 42 }}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="tc-select"
            style={{ width: 'auto', minWidth: 210 }}
          >
            {STATUS_TYPES.map((type) => (
              <option key={type} value={type} style={{ background: '#0A0F18' }}>
                {type === 'ALL' ? 'All Stage Statuses' : type}
              </option>
            ))}
          </select>
        </div>

        <div className="tc-table-wrap">
          <table className="tc-table">
            <thead>
              <tr>
                <th>SHA-256 Digest</th>
                <th>Product ID</th>
                <th>Location Transition</th>
                <th>Status Transition</th>
                <th>Updated By</th>
                <th>Timestamp</th>
                <th>On-Chain Tx</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 44, color: '#94A3B8' }}>
                    No audit records matched your filter.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    style={{ cursor: 'pointer' }}
                    title="Click to inspect record receipt"
                  >
                    <td>
                      <span className="mono" style={{ color: '#00D1FF', fontWeight: 600 }}>
                        {formatShortHash(tx.recordDigest, 10, 6)}
                      </span>
                    </td>
                    <td>
                      <span className="mono" style={{ color: '#00FFA3', fontWeight: 600 }}>
                        {tx.productId}
                      </span>
                    </td>
                    <td style={{ color: '#CBD5E1', fontSize: '0.84rem' }}>
                      {tx.previousLocation} → {tx.newLocation}
                    </td>
                    <td>
                      <span className="status-badge status-transit">
                        {tx.newStatus}
                      </span>
                    </td>
                    <td style={{ color: '#94A3B8', fontSize: '0.84rem' }}>
                      {tx.updatedByName} ({tx.updatedByRole})
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#CBD5E1', whiteSpace: 'nowrap' }}>
                      {new Date(tx.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <span className="status-badge status-confirmed" style={{ fontSize: '0.72rem' }}>
                        <CheckCircle2 size={12} />
                        <span>{tx.hash ? formatShortHash(tx.hash, 6, 4) : 'DB Sealed'}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedTx && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTx(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              background: 'rgba(4, 6, 10, 0.78)',
              backdropFilter: 'blur(8px)',
              display: 'grid',
              placeItems: 'center',
              padding: 16,
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel"
              style={{
                width: '100%',
                maxWidth: 660,
                padding: 'clamp(22px, 3vw, 32px)',
                borderColor: 'rgba(0, 255, 163, 0.4)',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <span className="status-badge status-confirmed" style={{ marginBottom: 8 }}>
                    <CheckCircle2 size={13} />
                    <span>{selectedTx.status}</span>
                  </span>
                  <h2 style={{ fontSize: '1.35rem' }}>Immutable History Record</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  aria-label="Close modal"
                  className="btn-ghost"
                  style={{ padding: 8 }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Product ID', value: selectedTx.productId, mono: true, color: '#00FFA3' },
                  { label: 'SHA-256 Record Digest', value: selectedTx.recordDigest, copyable: true, mono: true, color: '#00D1FF' },
                  { label: 'Blockchain Tx Hash', value: selectedTx.hash || 'Pending Smart Contract Anchor', mono: true },
                  { label: 'Timestamp', value: new Date(selectedTx.timestamp).toUTCString() },
                  { label: 'Location Transition', value: `${selectedTx.previousLocation} → ${selectedTx.newLocation}` },
                  { label: 'Status Transition', value: `${selectedTx.previousStatus} → ${selectedTx.newStatus}` },
                  { label: 'Updated By', value: `${selectedTx.updatedByName} (${selectedTx.updatedByRole})` },
                  { label: 'Notes', value: selectedTx.notes || '—' },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>{row.label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: '100%' }}>
                      <span
                        className={row.mono ? 'mono' : ''}
                        style={{
                          fontSize: '0.82rem',
                          color: row.color || '#F8FAFC',
                          wordBreak: 'break-all',
                          textAlign: 'right',
                        }}
                      >
                        {row.value}
                      </span>
                      {row.copyable && row.value && (
                        <button
                          type="button"
                          onClick={() => copyValue(row.label, row.value)}
                          className="btn-ghost"
                          style={{ padding: 5, flexShrink: 0 }}
                        >
                          <Copy size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, gap: 12, flexWrap: 'wrap' }}>
                {selectedTx.productId && (
                  <Link
                    to={`/product/${encodeURIComponent(selectedTx.productId)}`}
                    onClick={() => setSelectedTx(null)}
                    className="btn-neon"
                    style={{ padding: '10px 18px', fontSize: '0.85rem' }}
                  >
                    <span>Inspect Product Passport</span>
                    <ExternalLink size={14} />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  className="btn-outline-neon"
                  style={{ padding: '10px 18px', fontSize: '0.85rem' }}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
