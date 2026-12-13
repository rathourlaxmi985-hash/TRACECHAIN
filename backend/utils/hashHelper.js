import crypto from 'crypto';

/**
 * Computes an off-chain SHA-256 record digest for tamper detection and future
 * Solidity smart-contract metadataHash anchoring.
 * NOTE: This is NOT a blockchain transaction hash.
 */
export function computeRecordDigest(payload) {
  const serialized = JSON.stringify(payload);
  return crypto.createHash('sha256').update(serialized).digest('hex');
}

export function generateProductCode(prefix = 'TC') {
  const year = new Date().getFullYear().toString().slice(-2);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const randomChars = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${year}${randomDigits}-${randomChars}`;
}
