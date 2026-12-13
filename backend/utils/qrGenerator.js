import QRCode from 'qrcode';

export function buildVerificationUrl(productId) {
  const defaultBase = process.env.RENDER_EXTERNAL_URL
    ? `${process.env.RENDER_EXTERNAL_URL.replace(/\/+$/, '')}/verify`
    : 'http://localhost:4173/verify';
  const baseUrl = (process.env.FRONTEND_VERIFY_BASE_URL || defaultBase).replace(/\/+$/, '');
  return `${baseUrl}/${encodeURIComponent(productId)}`;
}

export async function generateProductQrDataUrl(productId) {
  const verificationUrl = buildVerificationUrl(productId);
  const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#05080D',
      light: '#FFFFFF',
    },
  });

  return {
    verificationUrl,
    qrDataUrl,
  };
}
