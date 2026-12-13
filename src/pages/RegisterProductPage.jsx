import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  Hash,
  ImagePlus,
  Loader2,
  PackagePlus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, makeProductSvgDataUri } from '../data/mockData';
import { generateUniqueProductId } from '../services/blockchainAdapter';
import { useTraceChain } from '../context/TraceChainContext';
import QrCodeCard from '../components/qr/QrCodeCard';

export default function RegisterProductPage() {
  const { registerProduct, user, notify } = useTraceChain();

  const [form, setForm] = useState(() => ({
    name: '',
    productId: generateUniqueProductId('TC'),
    manufacturer: user?.organization || user?.name || '',
    category: PRODUCT_CATEGORIES[0],
    location: '',
    mfgDate: new Date().toISOString().split('T')[0],
    description: '',
    image: '',
    imageName: '',
  }));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const isManufacturer = user?.role === 'Manufacturer';

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleRegenerateId = () => {
    handleChange('productId', generateUniqueProductId('TC'));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorMsg('Image size should be under 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: typeof reader.result === 'string' ? reader.result : '',
        imageName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const fillDemoSample = () => {
    setForm((prev) => ({
      ...prev,
      name: 'AeroShield LiDAR Navigation Module',
      productId: generateUniqueProductId('TC'),
      manufacturer: user?.organization || 'Helios Avionics GmbH',
      category: 'Aerospace & Robotics',
      location: 'Munich, Germany',
      mfgDate: new Date().toISOString().split('T')[0],
      description:
        'Solid-state autonomous navigation LiDAR unit with tamper-proof cryptographic calibration seal.',
      image: '',
      imageName: '',
    }));
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      const msg = 'Authentication required. Please sign in as a Manufacturer first.';
      setErrorMsg(msg);
      notify('error', 'Login Required', msg);
      return;
    }

    if (!isManufacturer) {
      const msg = `Your role is "${user.role}". Only authorized Manufacturer accounts can register products.`;
      setErrorMsg(msg);
      notify('error', 'Unauthorized Role', msg);
      return;
    }

    if (!form.name.trim() || !form.location.trim()) {
      setErrorMsg('Please fill in Product Name and Manufacturing Location.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await registerProduct(form);
      setResult(created);
    } catch (err) {
      const msg = err?.message || 'Registration failed.';
      setErrorMsg(msg);
      notify('error', 'Registration Rejected', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewArtwork =
    form.image ||
    makeProductSvgDataUri(form.name || 'NEW ASSET PASSPORT', form.category, '#00FFA3');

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
            marginBottom: 24,
          }}
        >
          <div>
            <div className="tc-pill" style={{ marginBottom: 12 }}>
              <PackagePlus size={14} />
              <span>MongoDB Product Registration</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)' }}>
              Register Product on TraceChain
            </h1>
            <p style={{ color: '#94A3B8', marginTop: 8, maxWidth: 640 }}>
              Persist a unique Product ID in MongoDB, compute a SHA-256 integrity digest, and
              generate a QR verification passport via the backend API.
            </p>
          </div>

          <button
            type="button"
            onClick={fillDemoSample}
            className="btn-outline-neon"
            style={{ padding: '10px 18px', fontSize: '0.86rem' }}
          >
            <Sparkles size={15} />
            <span>Auto-Fill Sample Data</span>
          </button>
        </motion.div>

        {!isManufacturer && (
          <div
            className="glass-card"
            style={{
              padding: '16px 20px',
              marginBottom: 24,
              borderColor: 'rgba(255, 184, 0, 0.4)',
              background: 'rgba(255, 184, 0, 0.08)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#FFB800', fontSize: '0.9rem' }}>
              <AlertTriangle size={18} />
              <span>
                {user
                  ? `Signed in as ${user.role}. Only authorized Manufacturer accounts can register products.`
                  : 'Sign in with a Manufacturer account to register products in MongoDB.'}
              </span>
            </div>
            <Link to="/login" className="btn-neon" style={{ padding: '9px 16px', fontSize: '0.84rem' }}>
              <ShieldCheck size={15} />
              <span>Sign In as Manufacturer</span>
            </Link>
          </div>
        )}

        <div className="tc-register-grid">
          <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 'clamp(22px, 3vw, 34px)' }}>
            <div className="grid-2" style={{ gap: 18 }}>
              <div>
                <label htmlFor="prod-name" className="tc-label">Product Name *</label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g., QuantumCore A18 Processor"
                  className="tc-input"
                />
              </div>

              <div>
                <label htmlFor="prod-id" className="tc-label">Unique Product ID</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="prod-id"
                    type="text"
                    value={form.productId}
                    onChange={(e) => handleChange('productId', e.target.value.toUpperCase())}
                    placeholder="TC-26XXXX-XXXX"
                    className="tc-input mono"
                    style={{ color: '#00FFA3', fontWeight: 600 }}
                  />
                  <button
                    type="button"
                    onClick={handleRegenerateId}
                    title="Generate New Product ID"
                    className="btn-ghost"
                    style={{ padding: '0 14px', flexShrink: 0 }}
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="prod-mfg" className="tc-label">Manufacturer Name *</label>
                <input
                  id="prod-mfg"
                  type="text"
                  required
                  value={form.manufacturer}
                  onChange={(e) => handleChange('manufacturer', e.target.value)}
                  placeholder="e.g., NovaSilicon Foundry"
                  className="tc-input"
                />
              </div>

              <div>
                <label htmlFor="prod-cat" className="tc-label">Product Category</label>
                <select
                  id="prod-cat"
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="tc-select"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} style={{ background: '#0A0F18' }}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-loc" className="tc-label">Manufacturing Location *</label>
                <input
                  id="prod-loc"
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g., Bengaluru, India"
                  className="tc-input"
                />
              </div>

              <div>
                <label htmlFor="prod-date" className="tc-label">Manufacturing Date</label>
                <input
                  id="prod-date"
                  type="date"
                  value={form.mfgDate}
                  onChange={(e) => handleChange('mfgDate', e.target.value)}
                  className="tc-input"
                />
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <label htmlFor="prod-desc" className="tc-label">Product Description</label>
              <textarea
                id="prod-desc"
                rows={3}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Specifications, batch serial range, compliance certifications, handling notes..."
                className="tc-textarea"
              />
            </div>

            <div style={{ marginTop: 18 }}>
              <label htmlFor="prod-img" className="tc-label">Product Image Upload (Optional)</label>
              <label
                htmlFor="prod-img"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: '14px 18px',
                  borderRadius: 12,
                  border: '1px dashed rgba(0, 255, 163, 0.35)',
                  background: 'rgba(0, 255, 163, 0.04)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ImagePlus size={20} color="#00FFA3" />
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                      {form.imageName ? form.imageName : 'Upload Product Photo (PNG / JPG / SVG)'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
                      Stored in MongoDB; defaults to futuristic vector asset artwork if omitted.
                    </div>
                  </div>
                </div>
                <span className="btn-ghost" style={{ padding: '7px 12px', fontSize: '0.8rem' }}>
                  Browse
                </span>
                <input
                  id="prod-img"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {errorMsg && (
              <div
                style={{
                  marginTop: 18,
                  padding: '12px 14px',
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

            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-neon"
                style={{ padding: '14px 30px', fontSize: '0.96rem', letterSpacing: '0.04em' }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>SAVING TO MONGODB...</span>
                  </>
                ) : (
                  <>
                    <PackagePlus size={18} />
                    <span>REGISTER PRODUCT</span>
                  </>
                )}
              </button>

              <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Database size={14} color="#00D1FF" />
                <span>Persists to MongoDB • Solidity anchoring ready</span>
              </span>
            </div>
          </form>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {result ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
              >
                <div
                  className="glass-card"
                  style={{
                    padding: 22,
                    borderColor: 'rgba(0, 255, 163, 0.5)',
                    background: 'rgba(0, 255, 163, 0.06)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#00FFA3' }}>
                    <CheckCircle2 size={22} />
                    <h3 style={{ fontSize: '1.15rem', color: '#00FFA3' }}>
                      Product Saved to Database
                    </h3>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#CBD5E1', marginTop: 8 }}>
                    Initial manufacturing history and QR verification passport created.
                  </p>

                  <div
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 10,
                      background: 'rgba(8, 11, 16, 0.78)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      fontSize: '0.8rem',
                    }}
                  >
                    <div>
                      <span style={{ color: '#94A3B8' }}>Product ID: </span>
                      <span className="mono" style={{ color: '#00FFA3', fontWeight: 700 }}>
                        {result.product.id}
                      </span>
                    </div>
                    <div style={{ wordBreak: 'break-all' }}>
                      <span style={{ color: '#94A3B8' }}>SHA-256 Digest: </span>
                      <span className="mono" style={{ color: '#00D1FF' }}>
                        {result.product.integrityHash}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: '#94A3B8' }}>Blockchain Tx: </span>
                      <span className="mono" style={{ color: '#FFB800' }}>
                        {result.product.blockchainTransactionHash || 'Pending Smart Contract Integration'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                    <Link
                      to={`/product/${encodeURIComponent(result.product.id)}`}
                      className="btn-outline-neon"
                      style={{ flex: 1, padding: '9px 14px', fontSize: '0.83rem' }}
                    >
                      <span>View Passport</span>
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/explore"
                      className="btn-ghost"
                      style={{ padding: '9px 14px', fontSize: '0.83rem' }}
                    >
                      <span>Open Dashboard</span>
                    </Link>
                  </div>
                </div>

                <QrCodeCard product={result.product} />
              </motion.div>
            ) : (
              <div className="glass-card" style={{ padding: 22 }}>
                <div style={{ fontSize: '0.78rem', color: '#00D1FF', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 12 }}>
                  Live Asset Card Preview
                </div>
                <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <img
                    src={previewArtwork}
                    alt="Product Preview"
                    style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ marginTop: 16 }}>
                  <div className="mono" style={{ fontSize: '0.82rem', color: '#00FFA3' }}>
                    {form.productId || 'TC-AUTO-ID'}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginTop: 4 }}>
                    {form.name || 'Untitled Supply Chain Asset'}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: 6 }}>
                    {form.manufacturer || 'Manufacturer'} • {form.location || 'Origin Location'}
                  </p>
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 14,
                      borderTop: '1px solid rgba(255,255,255,0.07)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.8rem',
                      color: '#64748B',
                    }}
                  >
                    <Hash size={14} color="#00D1FF" />
                    <span>QR Code & Integrity Digest generated on backend save</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .tc-register-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.75fr;
          gap: 26px;
          align-items: start;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 960px) {
          .tc-register-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
