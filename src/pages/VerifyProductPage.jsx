import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Database,
  ExternalLink,
  FileUp,
  Keyboard,
  Loader2,
  MapPin,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTraceChain } from '../context/TraceChainContext';
import { formatShortHash, parseQrPayload } from '../services/blockchainAdapter';
import SupplyChainTimeline from '../components/supplychain/SupplyChainTimeline';

export default function VerifyProductPage() {
  const { productId: routeProductId } = useParams();
  const [searchParams] = useSearchParams();
  const { products, verifyProductById, notify } = useTraceChain();

  const initialTarget = routeProductId
    ? decodeURIComponent(routeProductId)
    : searchParams.get('id') || '';

  const [mode, setMode] = useState('manual');
  const [manualId, setManualId] = useState(initialTarget);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanRafRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (scanRafRef.current) {
      cancelAnimationFrame(scanRafRef.current);
      scanRafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const runVerification = useCallback(
    async (idInput) => {
      const cleaned = parseQrPayload(idInput);
      if (!cleaned) {
        notify('error', 'Missing Product ID', 'Enter a Product ID or scan a QR code first.');
        return;
      }

      setManualId(cleaned);
      setIsVerifying(true);
      try {
        const res = await verifyProductById(cleaned);
        setVerificationResult(res);
        if (res.authentic) {
          notify(
            'success',
            'Product Verified (Database)',
            `${res.product.name} (${res.product.id}) matched MongoDB records.`
          );
        } else {
          notify(
            'error',
            'Verification Failed',
            `Product ID "${cleaned}" was not found in MongoDB.`
          );
        }
      } catch (err) {
        notify('error', 'Verification Error', err?.message || 'Unable to verify product.');
      } finally {
        setIsVerifying(false);
      }
    },
    [notify, verifyProductById]
  );

  useEffect(() => {
    if (!initialTarget) return undefined;
    const timer = setTimeout(() => {
      runVerification(initialTarget);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeProductId]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    runVerification(manualId);
  };

  const handleQrImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus('Decoding QR image...');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setUploadStatus('Unable to read image canvas.');
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code && code.data) {
          const decodedId = parseQrPayload(code.data);
          setUploadStatus(`Decoded QR Payload → ${decodedId}`);
          runVerification(decodedId);
        } else {
          setUploadStatus('No valid QR code detected in the uploaded image.');
          notify('error', 'QR Decode Failed', 'Could not detect a readable QR code in this image.');
        }
      };
      img.onerror = () => setUploadStatus('Failed to load image file.');
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const startCameraScanner = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is unavailable. Use "Simulate QR Scan" or Upload QR.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute('playsinline', 'true');
        video.play();

        const scanFrame = () => {
          if (!videoRef.current || !canvasRef.current) return;
          const v = videoRef.current;
          if (v.readyState === v.HAVE_ENOUGH_DATA) {
            const canvas = canvasRef.current;
            canvas.width = v.videoWidth;
            canvas.height = v.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height);
              if (code && code.data) {
                stopCamera();
                runVerification(code.data);
                return;
              }
            }
          }
          scanRafRef.current = requestAnimationFrame(scanFrame);
        };
        scanRafRef.current = requestAnimationFrame(scanFrame);
      }, 100);
    } catch {
      setCameraError('Camera permission denied or no camera detected. Use "Simulate QR Scan" or upload a QR PNG.');
    }
  };

  const handleModeSwitch = (nextMode) => {
    if (nextMode !== 'scan') stopCamera();
    setMode(nextMode);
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
          <div className="tc-pill" style={{ marginBottom: 12 }}>
            <QrCode size={14} />
            <span>QR & Database Provenance Verification</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)' }}>
            Verify Product & QR Provenance
          </h1>
          <p style={{ color: '#94A3B8', marginTop: 8, maxWidth: 680 }}>
            Scan a TraceChain QR code, upload a QR image, or enter a Product ID to verify its
            registered manufacturer details and supply chain history in MongoDB.
          </p>
        </motion.div>

        <div className="glass-panel" style={{ padding: 'clamp(20px, 3vw, 32px)', marginBottom: 28 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 22 }}>
            {[
              { id: 'manual', label: 'Enter Product ID', icon: Keyboard },
              { id: 'upload', label: 'Upload QR Image', icon: FileUp },
              { id: 'scan', label: 'Scan QR Code', icon: Camera },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 18px',
                    borderRadius: 12,
                    border: active
                      ? '1px solid rgba(0, 255, 163, 0.55)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    background: active ? 'rgba(0, 255, 163, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                    color: active ? '#00FFA3' : '#CBD5E1',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {mode === 'manual' && (
            <form onSubmit={handleManualSubmit}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ position: 'relative', flex: '1 1 280px' }}>
                  <Search
                    size={18}
                    color="#64748B"
                    style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value)}
                    placeholder="Enter Product ID or Verification URL (e.g., TC-264821-NX9)"
                    className="tc-input mono"
                    style={{ paddingLeft: 44, fontSize: '1rem' }}
                  />
                </div>
                <button type="submit" disabled={isVerifying} className="btn-neon" style={{ minWidth: 185 }}>
                  {isVerifying ? (
                    <>
                      <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      <span>Verify Product</span>
                    </>
                  )}
                </button>
              </div>

              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Quick Test IDs:</span>
                {products.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => runVerification(p.id)}
                    className="btn-ghost mono"
                    style={{ padding: '5px 11px', fontSize: '0.76rem', color: '#00FFA3' }}
                  >
                    {p.id}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => runVerification('TC-FAKE-9999')}
                  className="btn-ghost mono"
                  style={{
                    padding: '5px 11px',
                    fontSize: '0.76rem',
                    color: '#FF4D6D',
                    borderColor: 'rgba(255,77,109,0.35)',
                  }}
                >
                  TC-FAKE-9999 (Test Invalid)
                </button>
              </div>
            </form>
          )}

          {mode === 'upload' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label
                htmlFor="qr-file-upload"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '34px 20px',
                  borderRadius: 16,
                  border: '1.5px dashed rgba(0, 209, 255, 0.45)',
                  background: 'rgba(0, 209, 255, 0.05)',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <FileUp size={28} color="#00D1FF" />
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  Drop or Browse a TraceChain QR Image (PNG / JPG)
                </div>
                <div style={{ fontSize: '0.84rem', color: '#94A3B8' }}>
                  Download any product QR code from Registration or Passport and upload it here to verify via backend API.
                </div>
                <input
                  id="qr-file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleQrImageUpload}
                  style={{ display: 'none' }}
                />
              </label>

              {uploadStatus && (
                <div className="mono" style={{ fontSize: '0.84rem', color: '#00FFA3' }}>
                  {uploadStatus}
                </div>
              )}
            </div>
          )}

          {mode === 'scan' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: '100%',
                  maxWidth: 420,
                  height: 280,
                  borderRadius: 18,
                  border: '1px solid rgba(0, 255, 163, 0.35)',
                  background: 'rgba(5, 8, 13, 0.9)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {cameraActive ? (
                  <>
                    <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '10%',
                        right: '10%',
                        height: 2,
                        background: '#00FFA3',
                        boxShadow: '0 0 14px #00FFA3',
                        animation: 'scanBeam 2.4s ease-in-out infinite',
                      }}
                    />
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: 24, color: '#94A3B8' }}>
                    <CameraOff size={34} color="#00D1FF" style={{ marginBottom: 10 }} />
                    <div style={{ fontSize: '0.9rem' }}>
                      {cameraError || 'Camera scanner idle. Start camera or simulate a live scan.'}
                    </div>
                  </div>
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {!cameraActive ? (
                  <button type="button" onClick={startCameraScanner} className="btn-neon">
                    <Camera size={17} />
                    <span>Start Live Camera</span>
                  </button>
                ) : (
                  <button type="button" onClick={stopCamera} className="btn-outline-neon">
                    <CameraOff size={17} />
                    <span>Stop Camera</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => runVerification(products[0]?.id || 'TC-264821-NX9')}
                  className="btn-outline-neon"
                >
                  <Sparkles size={16} color="#00FFA3" />
                  <span>Simulate QR Scan</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {verificationResult && (
          <motion.div
            key={verificationResult.queriedId + String(verificationResult.authentic)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {verificationResult.authentic && verificationResult.product ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                <div
                  className="glass-panel"
                  style={{
                    padding: 'clamp(22px, 3vw, 34px)',
                    borderColor: 'rgba(0, 255, 163, 0.5)',
                    boxShadow: '0 0 42px rgba(0, 255, 163, 0.14)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 14,
                      paddingBottom: 20,
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      marginBottom: 22,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: 'rgba(0, 255, 163, 0.16)',
                          border: '1px solid rgba(0, 255, 163, 0.5)',
                          display: 'grid',
                          placeItems: 'center',
                          color: '#00FFA3',
                        }}
                      >
                        <ShieldCheck size={26} />
                      </div>
                      <div>
                        <span className="status-badge status-verified" style={{ fontSize: '0.84rem' }}>
                          <CheckCircle2 size={15} />
                          <span>VERIFIED AUTHENTIC (MONGODB RECORD)</span>
                        </span>
                        <div style={{ fontSize: '0.82rem', color: '#94A3B8', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Database size={13} color="#00D1FF" />
                          <span>
                            {verificationResult.blockchainVerification?.note ||
                              'Database record verified. Smart contract verification pending.'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/product/${encodeURIComponent(verificationResult.product.id)}`}
                      className="btn-outline-neon"
                      style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                    >
                      <span>Open Full Passport</span>
                      <ExternalLink size={14} />
                    </Link>
                  </div>

                  <div className="tc-verify-summary">
                    <img
                      src={verificationResult.product.image}
                      alt={verificationResult.product.name}
                      style={{
                        width: '100%',
                        height: 220,
                        objectFit: 'cover',
                        borderRadius: 16,
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}
                    />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <div className="mono" style={{ color: '#00FFA3', fontSize: '0.86rem', fontWeight: 700 }}>
                          ID: {verificationResult.product.id}
                        </div>
                        <h2 style={{ fontSize: '1.65rem', marginTop: 4 }}>
                          {verificationResult.product.name}
                        </h2>
                        <p style={{ color: '#94A3B8', marginTop: 6, fontSize: '0.92rem' }}>
                          {verificationResult.product.description}
                        </p>
                      </div>

                      <div className="grid-2" style={{ gap: 12 }}>
                        <div className="glass-card" style={{ padding: 13 }}>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Manufacturer</div>
                          <div style={{ fontWeight: 600, marginTop: 2 }}>
                            {verificationResult.product.manufacturer}
                          </div>
                          {verificationResult.manufacturer?.email && (
                            <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 2 }}>
                              {verificationResult.manufacturer.email}
                            </div>
                          )}
                        </div>
                        <div className="glass-card" style={{ padding: 13 }}>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>Manufacturing Location</div>
                          <div style={{ fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={14} color="#00D1FF" />
                            <span>{verificationResult.product.origin}</span>
                          </div>
                        </div>
                        <div className="glass-card" style={{ padding: 13 }}>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>SHA-256 Integrity Hash</div>
                          <div className="mono" style={{ fontSize: '0.78rem', color: '#00FFA3', marginTop: 2 }}>
                            {formatShortHash(verificationResult.product.integrityHash, 10, 8)}
                          </div>
                        </div>
                        <div className="glass-card" style={{ padding: 13 }}>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>On-Chain Blockchain Status</div>
                          <div className="mono" style={{ fontSize: '0.78rem', color: '#FFB800', marginTop: 2 }}>
                            {verificationResult.blockchainVerification?.transactionHash ||
                              'Pending Smart Contract Anchor'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: 'clamp(22px, 3vw, 34px)' }}>
                  <h3 style={{ fontSize: '1.35rem', marginBottom: 6 }}>
                    Chronological Supply Chain History
                  </h3>
                  <p style={{ color: '#94A3B8', fontSize: '0.88rem', marginBottom: 24 }}>
                    Verified history entries fetched directly from MongoDB.
                  </p>
                  <SupplyChainTimeline timeline={verificationResult.product.timeline} />
                </div>
              </div>
            ) : (
              <div
                className="glass-panel"
                style={{
                  padding: 'clamp(26px, 4vw, 40px)',
                  borderColor: 'rgba(255, 77, 109, 0.55)',
                  background: 'rgba(255, 77, 109, 0.07)',
                  boxShadow: '0 0 40px rgba(255, 77, 109, 0.16)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 18 }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 16,
                      background: 'rgba(255, 77, 109, 0.18)',
                      border: '1px solid rgba(255, 77, 109, 0.5)',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#FF4D6D',
                      flexShrink: 0,
                    }}
                  >
                    <ShieldAlert size={28} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <span className="status-badge status-failed" style={{ marginBottom: 10 }}>
                      <AlertTriangle size={14} />
                      <span>WARNING: INVALID / UNREGISTERED PRODUCT ID</span>
                    </span>
                    <h2 style={{ fontSize: '1.55rem', color: '#FF4D6D' }}>
                      No Authentic Record Found for "{verificationResult.queriedId}"
                    </h2>
                    <p style={{ color: '#CBD5E1', marginTop: 10, lineHeight: 1.65 }}>
                      This Product ID does not exist in the TraceChain MongoDB database. Do not
                      treat this item as authentic without direct confirmation from the manufacturer.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      <style>{`
        .tc-verify-summary {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 24px;
          align-items: start;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 820px) {
          .tc-verify-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
