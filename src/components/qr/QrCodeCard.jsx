import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, ShieldCheck } from 'lucide-react';
import { encodeQrPayload } from '../../services/blockchainAdapter';
import { useTraceChain } from '../../context/TraceChainContext';

export default function QrCodeCard({ product, compact = false }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const { notify } = useTraceChain();

  useEffect(() => {
    if (!product) return;
    if (product.qrCode) {
      setQrDataUrl(product.qrCode);
      return;
    }
    let active = true;
    const payload = encodeQrPayload(product);
    QRCode.toDataURL(payload, {
      width: 340,
      margin: 2,
      color: {
        dark: '#05080D',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [product]);

  if (!product) return null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(product.id);
      setCopied(true);
      notify('info', 'Product ID Copied', `${product.id} copied to clipboard.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('error', 'Copy Failed', 'Could not access clipboard.');
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `TRACECHAIN-QR-${product.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('success', 'QR Code Downloaded', `Saved TRACECHAIN-QR-${product.id}.png`);
  };

  return (
    <div
      className="glass-card"
      style={{
        padding: compact ? 18 : 24,
        border: '1px solid rgba(0, 255, 163, 0.28)',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          marginBottom: 14,
          color: '#00FFA3',
          fontSize: '0.82rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        <QrCode size={16} />
        <span>Cryptographic Asset QR</span>
      </div>

      <div
        style={{
          display: 'inline-block',
          padding: 14,
          borderRadius: 18,
          background: '#FFFFFF',
          boxShadow: '0 0 32px rgba(0, 255, 163, 0.22)',
          position: 'relative',
        }}
      >
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR Code for ${product.name}`}
            style={{
              width: compact ? 156 : 196,
              height: compact ? 156 : 196,
              display: 'block',
              borderRadius: 6,
            }}
          />
        ) : (
          <div
            style={{
              width: compact ? 156 : 196,
              height: compact ? 156 : 196,
              display: 'grid',
              placeItems: 'center',
              color: '#080B10',
              fontSize: '0.82rem',
            }}
          >
            Generating QR...
          </div>
        )}
      </div>

      <div className="mono" style={{ marginTop: 14, fontSize: '0.92rem', fontWeight: 700, color: '#F8FAFC' }}>
        {product.id}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          justifyContent: 'center',
          marginTop: 16,
        }}
      >
        <button type="button" onClick={handleDownload} className="btn-outline-neon" style={{ padding: '9px 14px', fontSize: '0.82rem' }}>
          <Download size={15} />
          <span>Download QR</span>
        </button>

        <button type="button" onClick={handleCopyId} className="btn-ghost" style={{ padding: '9px 14px', fontSize: '0.82rem' }}>
          {copied ? <Check size={15} color="#00FFA3" /> : <Copy size={15} />}
          <span>{copied ? 'Copied' : 'Copy ID'}</span>
        </button>

        <Link
          to={`/verify?id=${encodeURIComponent(product.id)}`}
          className="btn-neon"
          style={{ padding: '9px 14px', fontSize: '0.82rem' }}
        >
          <ShieldCheck size={15} />
          <span>Verify Now</span>
        </Link>
      </div>
    </div>
  );
}
