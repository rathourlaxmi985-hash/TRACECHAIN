import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Hash,
  Loader2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';
import QrCodeCard from '../components/qr/QrCodeCard';
import SupplyChainTimeline from '../components/supplychain/SupplyChainTimeline';
import { formatShortHash } from '../services/blockchainAdapter';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || '');
  const { fetchProductDetails, updateProductCheckpoint, user, notify } = useTraceChain();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newStatus, setNewStatus] = useState('In Transit');
  const [updating, setUpdating] = useState(false);

  const canUpdate = user && (user.role === 'Manufacturer' || user.role === 'Distributor');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFoundError('');

    fetchProductDetails(decodedId)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setNewStatus(
          res.product?.status === 'Manufacturing'
            ? 'Quality Inspection'
            : res.product?.status === 'In Transit'
            ? 'Delivered'
            : 'In Transit'
        );
      })
      .catch((err) => {
        if (!active) return;
        setProduct(null);
        setNotFoundError(err?.message || `No product found with ID ${decodedId}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [decodedId, fetchProductDetails]);

  const handleQuickUpdate = async (e) => {
    e.preventDefault();
    if (!product) return;
    setUpdating(true);
    try {
      await updateProductCheckpoint(product.id, {
        currentLocation: newLocation.trim() || product.currentLocation,
        currentStatus: newStatus,
      });
      const refreshed = await fetchProductDetails(product.id);
      setProduct(refreshed.product);
      setNewLocation('');
    } catch (err) {
      notify('error', 'Update Denied', err?.message || 'Unable to update product.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="tc-page">
        <div className="tc-container">
          <div className="glass-panel" style={{ padding: 54, textAlign: 'center', maxWidth: 540, margin: '0 auto' }}>
            <Loader2 size={36} color="#00FFA3" style={{ animation: 'spin 1s linear infinite', marginBottom: 14 }} />
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Loading Product Passport from MongoDB...</div>
          </div>
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="tc-page">
        <div className="tc-container">
          <div className="glass-panel" style={{ padding: 48, textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
            <AlertTriangle size={44} color="#FF4D6D" style={{ marginBottom: 14 }} />
            <h1 style={{ fontSize: '1.75rem' }}>Product Passport Not Found</h1>
            <p style={{ color: '#94A3B8', marginTop: 10 }}>
              {notFoundError || (
                <>
                  No registered product matched ID{' '}
                  <span className="mono" style={{ color: '#FF4D6D' }}>{decodedId}</span> in MongoDB.
                </>
              )}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
              <Link to="/explore" className="btn-outline-neon">
                <ArrowLeft size={16} />
                <span>Back to Dashboard</span>
              </Link>
              <Link to="/verify" className="btn-neon">
                <span>Verify Another ID</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tc-page">
      <div className="tc-container">
        <div style={{ marginBottom: 22 }}>
          <Link to="/explore" className="btn-ghost" style={{ padding: '8px 14px' }}>
            <ArrowLeft size={15} />
            <span>Back to Product Dashboard</span>
          </Link>
        </div>

        <div className="tc-detail-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass-panel"
              style={{ padding: 'clamp(22px, 3vw, 32px)' }}
            >
              <div className="tc-detail-hero">
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: 220,
                    objectFit: 'cover',
                    borderRadius: 16,
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                />
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                    <span className="status-badge status-verified">
                      <CheckCircle2 size={13} />
                      <span>{product.verificationStatus}</span>
                    </span>
                    <span
                      className={`status-badge ${
                        product.status === 'Delivered'
                          ? 'status-delivered'
                          : product.status === 'In Transit'
                          ? 'status-transit'
                          : 'status-manufacturing'
                      }`}
                    >
                      {product.status}
                    </span>
                  </div>

                  <div className="mono" style={{ color: '#00FFA3', fontSize: '0.88rem', fontWeight: 700 }}>
                    {product.id}
                  </div>
                  <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.05rem)', marginTop: 4 }}>
                    {product.name}
                  </h1>
                  <p style={{ color: '#94A3B8', marginTop: 10, fontSize: '0.93rem', lineHeight: 1.65 }}>
                    {product.description || 'Registered supply chain asset with immutable audit history.'}
                  </p>
                </div>
              </div>

              <div className="grid-4" style={{ marginTop: 22, gap: 12 }}>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.73rem', color: '#64748B' }}>Manufacturer</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: 3 }}>{product.manufacturer}</div>
                </div>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.73rem', color: '#64748B' }}>Origin</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={13} color="#00D1FF" />
                    <span>{product.origin}</span>
                  </div>
                </div>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.73rem', color: '#64748B' }}>Mfg. Date</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={13} color="#00FFA3" />
                    <span>{product.mfgDate}</span>
                  </div>
                </div>
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.73rem', color: '#64748B' }}>SHA-256 Digest</div>
                  <div className="mono" style={{ fontWeight: 600, fontSize: '0.8rem', color: '#00D1FF', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Hash size={13} />
                    <span>{formatShortHash(product.integrityHash, 7, 5)}</span>
                  </div>
                </div>
              </div>

              {canUpdate && product.status !== 'Delivered' && (
                <form
                  onSubmit={handleQuickUpdate}
                  style={{
                    marginTop: 20,
                    paddingTop: 18,
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="tc-select"
                    style={{ width: 'auto', minWidth: 180 }}
                  >
                    {['Manufacturing', 'Quality Inspection', 'In Warehouse', 'In Transit', 'At Retailer', 'Delivered'].map(
                      (st) => (
                        <option key={st} value={st} style={{ background: '#0A0F18' }}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="New checkpoint location..."
                    className="tc-input"
                    style={{ flex: '1 1 220px' }}
                  />
                  <button type="submit" disabled={updating} className="btn-neon" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
                    {updating ? 'Updating...' : 'Record Status Update'}
                  </button>
                </form>
              )}
            </motion.div>

            <div className="glass-panel" style={{ padding: 'clamp(22px, 3vw, 32px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
                <ShieldCheck size={20} color="#00FFA3" />
                <h2 style={{ fontSize: '1.35rem' }}>Complete Supply Chain History</h2>
              </div>
              <SupplyChainTimeline timeline={product.timeline} />
            </div>
          </div>

          <div style={{ position: 'sticky', top: 96 }}>
            <QrCodeCard product={product} />
          </div>
        </div>
      </div>

      <style>{`
        .tc-detail-grid {
          display: grid;
          grid-template-columns: 1fr 330px;
          gap: 26px;
          align-items: start;
        }
        .tc-detail-hero {
          display: grid;
          grid-template-columns: 270px 1fr;
          gap: 22px;
          align-items: center;
        }
        @media (max-width: 1024px) {
          .tc-detail-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 720px) {
          .tc-detail-hero {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
