import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Eye,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';
import { productsApi } from '../services/apiClient';
import { mapProductFromApi } from '../services/blockchainAdapter';

const STATUS_FILTERS = ['All Products', 'Manufacturing', 'In Transit', 'Delivered'];

export default function ExploreDashboardPage() {
  const { products, dashboardStats, refreshData, notify } = useTraceChain();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Products');
  const [displayedProducts, setDisplayedProducts] = useState(products);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setDisplayedProducts(products);
  }, [products]);

  // Query backend search/filter API cleanly when searchQuery or activeFilter changes
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await productsApi.list({
          search: searchQuery.trim() || undefined,
          status: activeFilter !== 'All Products' ? activeFilter : undefined,
        });
        if (active) {
          setDisplayedProducts((res.products || []).map((p) => mapProductFromApi(p)));
        }
      } catch {
        // fallback to current state on transient error
      } finally {
        if (active) setSearching(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeFilter, searchQuery]);

  const handleRefresh = async () => {
    try {
      await refreshData();
      notify('info', 'Dashboard Synced', 'Loaded latest statistics and products from MongoDB.');
    } catch (err) {
      notify('error', 'Sync Failed', err?.message || 'Unable to reach backend.');
    }
  };

  const kpiCards = [
    {
      label: 'Total Registered Products',
      value: dashboardStats.totalProducts,
      icon: Boxes,
      color: '#00FFA3',
      hint: `${dashboardStats.manufacturing} in manufacturing`,
    },
    {
      label: 'Products in Transit',
      value: dashboardStats.inTransit,
      icon: Truck,
      color: '#00D1FF',
      hint: `${dashboardStats.totalShipments} total shipments`,
    },
    {
      label: 'Delivered Products',
      value: dashboardStats.delivered,
      icon: CheckCircle2,
      color: '#00FFA3',
      hint: 'Final delivery confirmed',
    },
    {
      label: 'History Audit Events',
      value: dashboardStats.verifiedTxCount,
      icon: ShieldCheck,
      color: '#00D1FF',
      hint: `${dashboardStats.totalVerifiedProducts} DB-verified products`,
    },
  ];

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
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 18,
            marginBottom: 28,
          }}
        >
          <div>
            <div className="tc-pill" style={{ marginBottom: 12 }}>
              <Boxes size={14} />
              <span>MongoDB Live Supply Chain Dashboard</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)' }}>
              Product Tracking Dashboard
            </h1>
            <p style={{ color: '#94A3B8', marginTop: 8 }}>
              Monitor registered assets, inspect custody checkpoints, and search MongoDB records in real time.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" onClick={handleRefresh} className="btn-ghost">
              <RefreshCw size={15} />
              <span>Refresh Data</span>
            </button>
            <Link to="/register" className="btn-neon" style={{ padding: '11px 20px' }}>
              <PlusCircle size={17} />
              <span>Register Product</span>
            </Link>
          </div>
        </motion.div>

        <div className="grid-4" style={{ marginBottom: 28 }}>
          {kpiCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card glass-card-hover"
                style={{ padding: 22 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.84rem', color: '#94A3B8', fontWeight: 600 }}>
                    {card.label}
                  </span>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 11,
                      display: 'grid',
                      placeItems: 'center',
                      background: `${card.color}16`,
                      border: `1px solid ${card.color}40`,
                      color: card.color,
                    }}
                  >
                    <Icon size={18} />
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '2rem',
                    fontWeight: 700,
                    marginTop: 10,
                  }}
                >
                  {card.value}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>{card.hint}</div>
              </motion.div>
            );
          })}
        </div>

        <div
          className="glass-card"
          style={{
            padding: 18,
            marginBottom: 22,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 440 }}>
            <Search
              size={17}
              color="#64748B"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search MongoDB by Name, Product ID, Manufacturer, Location..."
              className="tc-input"
              style={{ paddingLeft: 42 }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {STATUS_FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  style={{
                    padding: '9px 15px',
                    borderRadius: 10,
                    border: active
                      ? '1px solid rgba(0, 255, 163, 0.5)'
                      : '1px solid rgba(255, 255, 255, 0.09)',
                    background: active ? 'rgba(0, 255, 163, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                    color: active ? '#00FFA3' : '#CBD5E1',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="tc-table-wrap">
          <table className="tc-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Product ID</th>
                <th>Manufacturer</th>
                <th>Current Location</th>
                <th>Shipment Status</th>
                <th>Verification Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 48, color: '#94A3B8' }}>
                    {searching
                      ? 'Searching database...'
                      : `No products matched "${searchQuery}" under ${activeFilter}.`}
                  </td>
                </tr>
              ) : (
                displayedProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            width: 46,
                            height: 36,
                            objectFit: 'cover',
                            borderRadius: 8,
                            border: '1px solid rgba(255,255,255,0.1)',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: '#F8FAFC' }}>{product.name}</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                            {product.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="mono" style={{ color: '#00FFA3', fontWeight: 600, fontSize: '0.84rem' }}>
                        {product.id}
                      </span>
                    </td>
                    <td style={{ color: '#CBD5E1' }}>{product.manufacturer}</td>
                    <td style={{ color: '#94A3B8' }}>{product.currentLocation}</td>
                    <td>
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
                    </td>
                    <td>
                      <span className="status-badge status-verified">
                        <CheckCircle2 size={13} />
                        <span>{product.verificationStatus}</span>
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/product/${encodeURIComponent(product.id)}`}
                        className="btn-outline-neon"
                        style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                      >
                        <Eye size={14} />
                        <span>View Details</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            fontSize: '0.84rem',
            color: '#94A3B8',
          }}
        >
          <span>
            Showing <strong style={{ color: '#F8FAFC' }}>{displayedProducts.length}</strong> of{' '}
            <strong style={{ color: '#F8FAFC' }}>{products.length}</strong> registered products
          </span>
          <Link to="/explorer" style={{ color: '#00D1FF', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span>Inspect chronological audit records in Explorer</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
