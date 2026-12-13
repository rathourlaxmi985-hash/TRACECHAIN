import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  Search,
  Truck,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';
import { historyApi, shipmentsApi } from '../services/apiClient';
import { mapHistoryToTimeline } from '../services/blockchainAdapter';
import SupplyChainTimeline from '../components/supplychain/SupplyChainTimeline';

const SHIPMENT_STATUS_OPTIONS = ['Pending', 'In Transit', 'Delivered', 'Delayed'];
const TRANSPORT_OPTIONS = ['Air Freight', 'Sea Cargo', 'Road Logistics', 'Rail Freight', 'Cold Chain Express'];

export default function TrackShipmentPage() {
  const { products, user, createShipment, updateShipmentStatus, notify } = useTraceChain();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [productShipments, setProductShipments] = useState([]);
  const [productTimeline, setProductTimeline] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Create shipment state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [sender, setSender] = useState('');
  const [receiver, setReceiver] = useState('');
  const [sourceLocation, setSourceLocation] = useState('');
  const [destinationLocation, setDestinationLocation] = useState('');
  const [transportMethod, setTransportMethod] = useState(TRANSPORT_OPTIONS[0]);
  const [expectedDelivery, setExpectedDelivery] = useState(() => {
    const d = new Date(Date.now() + 5 * 24 * 3600 * 1000);
    return d.toISOString().split('T')[0];
  });

  // Update shipment state
  const [selectedShipmentId, setSelectedShipmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('In Transit');
  const [nextLocation, setNextLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canModify = user && (user.role === 'Manufacturer' || user.role === 'Distributor');

  const matchingProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.currentLocation.toLowerCase().includes(q)
    );
  }, [products, query]);

  const activeProduct = useMemo(() => {
    if (selectedId) {
      const match = products.find((p) => p.id === selectedId);
      if (match) return match;
    }
    return products.find((p) => p.status === 'In Transit') || matchingProducts[0] || products[0] || null;
  }, [matchingProducts, products, selectedId]);

  useEffect(() => {
    if (!activeProduct) return;
    let mounted = true;
    setLoadingDetails(true);

    Promise.all([
      shipmentsApi.getByProductId(activeProduct.id),
      historyApi.getByProductId(activeProduct.id),
    ])
      .then(([shipRes, histRes]) => {
        if (!mounted) return;
        const ships = shipRes?.shipments || [];
        setProductShipments(ships);
        if (ships[0]) {
          setSelectedShipmentId(ships[0]._id);
          setNextStatus(ships[0].shipmentStatus === 'In Transit' ? 'Delivered' : 'In Transit');
        } else {
          setSelectedShipmentId('');
        }
        setProductTimeline(mapHistoryToTimeline(histRes?.history || [], activeProduct));
        setSender(activeProduct.manufacturer || '');
        setSourceLocation(activeProduct.currentLocation || '');
      })
      .catch(() => {
        if (mounted) {
          setProductTimeline(activeProduct.timeline || []);
        }
      })
      .finally(() => {
        if (mounted) setLoadingDetails(false);
      });

    return () => {
      mounted = false;
    };
  }, [activeProduct]);

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    if (!activeProduct) return;
    setSubmitting(true);
    try {
      await createShipment({
        productId: activeProduct.id,
        sender: sender || activeProduct.manufacturer,
        receiver,
        sourceLocation: sourceLocation || activeProduct.currentLocation,
        destinationLocation,
        transportMethod,
        expectedDelivery,
        shipmentStatus: 'In Transit',
      });
      setShowCreateForm(false);
      setReceiver('');
      setDestinationLocation('');
      const [shipRes, histRes] = await Promise.all([
        shipmentsApi.getByProductId(activeProduct.id),
        historyApi.getByProductId(activeProduct.id),
      ]);
      setProductShipments(shipRes?.shipments || []);
      setProductTimeline(mapHistoryToTimeline(histRes?.history || [], activeProduct));
    } catch (err) {
      notify('error', 'Shipment Creation Failed', err?.message || 'Unable to create shipment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateShipment = async (e) => {
    e.preventDefault();
    if (!selectedShipmentId || !activeProduct) return;
    setSubmitting(true);
    try {
      await updateShipmentStatus(selectedShipmentId, {
        shipmentStatus: nextStatus,
        currentLocation: nextLocation.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setNextLocation('');
      setNotes('');
      const [shipRes, histRes] = await Promise.all([
        shipmentsApi.getByProductId(activeProduct.id),
        historyApi.getByProductId(activeProduct.id),
      ]);
      setProductShipments(shipRes?.shipments || []);
      setProductTimeline(mapHistoryToTimeline(histRes?.history || [], activeProduct));
    } catch (err) {
      notify('error', 'Update Failed', err?.message || 'Unable to update shipment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tc-page">
      <div className="tc-container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ marginBottom: 28 }}
        >
          <div className="tc-pill tc-pill-blue" style={{ marginBottom: 12 }}>
            <Navigation size={14} />
            <span>MongoDB Shipment & Custody Telemetry</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)' }}>
            Track Shipment & Update Checkpoints
          </h1>
          <p style={{ color: '#94A3B8', marginTop: 8, maxWidth: 680 }}>
            Inspect real shipments and chronological history from MongoDB, or dispatch and update
            transit checkpoints as an authorized Manufacturer or Distributor.
          </p>
        </motion.div>

        <div className="tc-track-layout">
          {/* Left Selector */}
          <div className="glass-panel" style={{ padding: 20 }}>
            <div style={{ position: 'relative', marginBottom: 14 }}>
              <Search
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter products by ID or location..."
                className="tc-input"
                style={{ paddingLeft: 38, fontSize: '0.86rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 560, overflowY: 'auto', paddingRight: 4 }}>
              {matchingProducts.map((p) => {
                const isSelected = activeProduct?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    style={{
                      textAlign: 'left',
                      padding: 14,
                      borderRadius: 14,
                      border: isSelected
                        ? '1px solid rgba(0, 255, 163, 0.55)'
                        : '1px solid rgba(255, 255, 255, 0.07)',
                      background: isSelected
                        ? 'rgba(0, 255, 163, 0.09)'
                        : 'rgba(255, 255, 255, 0.025)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#00FFA3', fontWeight: 700 }}>
                        {p.id}
                      </span>
                      <span
                        className={`status-badge ${
                          p.status === 'Delivered'
                            ? 'status-delivered'
                            : p.status === 'In Transit'
                            ? 'status-transit'
                            : 'status-manufacturing'
                        }`}
                        style={{ padding: '3px 9px', fontSize: '0.7rem' }}
                      >
                        {p.status}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: '#F8FAFC', marginTop: 6 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={12} color="#00D1FF" />
                      <span>{p.currentLocation}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Shipment Console */}
          {activeProduct && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="glass-panel" style={{ padding: 'clamp(20px, 3vw, 30px)' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                  }}
                >
                  <div>
                    <div className="mono" style={{ color: '#00FFA3', fontSize: '0.84rem', fontWeight: 700 }}>
                      {activeProduct.id}
                    </div>
                    <h2 style={{ fontSize: '1.55rem', marginTop: 4 }}>{activeProduct.name}</h2>
                    <div style={{ color: '#94A3B8', fontSize: '0.88rem', marginTop: 6 }}>
                      Manufacturer: <strong style={{ color: '#F8FAFC' }}>{activeProduct.manufacturer}</strong> •
                      Current Location: <strong style={{ color: '#00D1FF' }}>{activeProduct.currentLocation}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {canModify && (
                      <button
                        type="button"
                        onClick={() => setShowCreateForm((v) => !v)}
                        className="btn-neon"
                        style={{ padding: '9px 15px', fontSize: '0.83rem' }}
                      >
                        <Plus size={15} />
                        <span>{showCreateForm ? 'Hide New Shipment' : 'New Shipment'}</span>
                      </button>
                    )}
                    <Link
                      to={`/product/${encodeURIComponent(activeProduct.id)}`}
                      className="btn-outline-neon"
                      style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                    >
                      <span>Passport & QR</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>

                {!canModify && (
                  <div
                    className="glass-card"
                    style={{
                      marginTop: 18,
                      padding: 14,
                      borderColor: 'rgba(255, 184, 0, 0.35)',
                      background: 'rgba(255, 184, 0, 0.06)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                      fontSize: '0.84rem',
                      color: '#FFB800',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={16} />
                      <span>Sign in as a Manufacturer or Distributor to create or update shipments.</span>
                    </span>
                    <Link to="/login" className="btn-ghost" style={{ padding: '6px 12px', color: '#00FFA3' }}>
                      Sign In
                    </Link>
                  </div>
                )}

                {/* Create New Shipment Form */}
                {canModify && showCreateForm && (
                  <form
                    onSubmit={handleCreateShipment}
                    className="glass-card"
                    style={{
                      marginTop: 20,
                      padding: 18,
                      borderColor: 'rgba(0, 255, 163, 0.35)',
                      background: 'rgba(0, 255, 163, 0.05)',
                    }}
                  >
                    <h4 style={{ marginBottom: 14, color: '#00FFA3' }}>Dispatch New Shipment</h4>
                    <div className="grid-2" style={{ gap: 12 }}>
                      <input
                        type="text"
                        required
                        value={sender}
                        onChange={(e) => setSender(e.target.value)}
                        placeholder="Sender Organization *"
                        className="tc-input"
                      />
                      <input
                        type="text"
                        required
                        value={receiver}
                        onChange={(e) => setReceiver(e.target.value)}
                        placeholder="Receiver Organization *"
                        className="tc-input"
                      />
                      <input
                        type="text"
                        required
                        value={sourceLocation}
                        onChange={(e) => setSourceLocation(e.target.value)}
                        placeholder="Source Location *"
                        className="tc-input"
                      />
                      <input
                        type="text"
                        required
                        value={destinationLocation}
                        onChange={(e) => setDestinationLocation(e.target.value)}
                        placeholder="Destination Location *"
                        className="tc-input"
                      />
                      <select
                        value={transportMethod}
                        onChange={(e) => setTransportMethod(e.target.value)}
                        className="tc-select"
                      >
                        {TRANSPORT_OPTIONS.map((t) => (
                          <option key={t} value={t} style={{ background: '#0A0F18' }}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        required
                        value={expectedDelivery}
                        onChange={(e) => setExpectedDelivery(e.target.value)}
                        className="tc-input"
                      />
                    </div>
                    <button type="submit" disabled={submitting} className="btn-neon" style={{ marginTop: 14, padding: '10px 18px', fontSize: '0.85rem' }}>
                      {submitting ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Truck size={15} />}
                      <span>Create Shipment</span>
                    </button>
                  </form>
                )}

                {/* Existing Shipments & Update Form */}
                <div style={{ marginTop: 22 }}>
                  <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                    Active Shipments ({productShipments.length})
                  </div>

                  {productShipments.length === 0 ? (
                    <div style={{ fontSize: '0.86rem', color: '#64748B', padding: '10px 0' }}>
                      No shipment records created yet for {activeProduct.id}.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {productShipments.map((s) => (
                        <div
                          key={s._id}
                          className="glass-card"
                          style={{
                            padding: 14,
                            borderColor:
                              selectedShipmentId === s._id
                                ? 'rgba(0, 209, 255, 0.45)'
                                : 'rgba(255,255,255,0.07)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                              {s.sourceLocation} → {s.destinationLocation}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: 3 }}>
                              {s.sender} → {s.receiver} • {s.transportMethod} • Current: {s.currentLocation}
                            </div>
                          </div>
                          <span
                            className={`status-badge ${
                              s.shipmentStatus === 'Delivered'
                                ? 'status-delivered'
                                : s.shipmentStatus === 'In Transit'
                                ? 'status-transit'
                                : s.shipmentStatus === 'Delayed'
                                ? 'status-failed'
                                : 'status-manufacturing'
                            }`}
                          >
                            {s.shipmentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {canModify && productShipments.length > 0 && (
                    <form
                      onSubmit={handleUpdateShipment}
                      className="glass-card"
                      style={{
                        marginTop: 14,
                        padding: 16,
                        borderColor: 'rgba(0, 209, 255, 0.3)',
                        background: 'rgba(0, 209, 255, 0.05)',
                      }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#00D1FF', marginBottom: 10 }}>
                        Update Shipment Status & Location
                      </div>
                      <div className="grid-3" style={{ gap: 10 }}>
                        <select
                          value={nextStatus}
                          onChange={(e) => setNextStatus(e.target.value)}
                          className="tc-select"
                        >
                          {SHIPMENT_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} style={{ background: '#0A0F18' }}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={nextLocation}
                          onChange={(e) => setNextLocation(e.target.value)}
                          placeholder="New Location (e.g., Frankfurt Hub)"
                          className="tc-input"
                        />
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Checkpoint notes (optional)"
                          className="tc-input"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-neon"
                        style={{ marginTop: 12, padding: '9px 18px', fontSize: '0.84rem' }}
                      >
                        <Truck size={15} />
                        <span>Update Shipment in MongoDB</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Chronological Timeline */}
              <div className="glass-panel" style={{ padding: 'clamp(20px, 3vw, 30px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Chronological Product History</h3>
                  <span className="status-badge status-verified">
                    <CheckCircle2 size={13} />
                    <span>{loadingDetails ? 'Syncing...' : 'MongoDB Synced'}</span>
                  </span>
                </div>
                <SupplyChainTimeline timeline={productTimeline} />
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .tc-track-layout {
          display: grid;
          grid-template-columns: 350px 1fr;
          gap: 24px;
          align-items: start;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 960px) {
          .tc-track-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
