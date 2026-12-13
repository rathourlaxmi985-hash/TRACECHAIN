import QRCode from 'qrcode';

export function buildVerificationUrl(productId) {
  const baseUrl = (process.env.FRONTEND_VERIFY_BASE_URL || 'http://localhost:3000/verify').replace(/\/+$/, '');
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
