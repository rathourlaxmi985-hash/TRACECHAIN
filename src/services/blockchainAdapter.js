import { makeProductSvgDataUri } from '../data/mockData';

/**
 * TraceChain Smart Contract & Ledger Adapter
 *
 * Connected to the Node.js + Express + MongoDB backend for persistent off-chain
 * provenance, while keeping payloads structured for future Solidity + Ethers.js
 * smart-contract anchoring.
 */

export const TRACECHAIN_NETWORK_INFO = {
  mode: 'MONGODB_OFFCHAIN_LEDGER',
  label: 'MongoDB Persistent Ledger (Solidity Integration Pending)',
  targetChain: 'Ethereum / Polygon PoS Compatible (EVM)',
  contractAddress: 'Pending Deployment (Solidity ^0.8.24 Ready)',
  solidityVersion: '^0.8.24',
  ethersReady: true,
};

export const TRACECHAIN_CONTRACT_ABI_PREVIEW = [
  'function registerProduct(string productId, string name, string manufacturer, string origin, bytes32 metadataHash) external returns (bytes32)',
  'function recordCheckpoint(string productId, uint8 stageIndex, string location, string actor) external returns (bytes32)',
  'function verifyProduct(string productId) external view returns (bool authentic, uint8 currentStage, address manufacturer)',
  'event ProductRegistered(string indexed productId, address indexed manufacturer, uint256 timestamp)',
  'event StageRecorded(string indexed productId, uint8 stageIndex, string location, bytes32 txHash)',
];

const CANONICAL_STATUS_STAGES = [
  { key: 'manufactured', title: 'Product Manufactured', statusMatch: 'Manufacturing' },
  { key: 'inspection', title: 'Quality Inspection Completed', statusMatch: 'Quality Inspection' },
  { key: 'warehouse', title: 'Product Received at Warehouse', statusMatch: 'In Warehouse' },
  { key: 'dispatched', title: 'Shipment Dispatched', statusMatch: 'In Transit' },
  { key: 'retailer', title: 'Product Reached Retailer', statusMatch: 'At Retailer' },
  { key: 'delivered', title: 'Product Delivered to Customer', statusMatch: 'Delivered' },
];

export function formatShortHash(hash, start = 8, end = 6) {
  if (!hash) return 'Pending On-Chain Anchor';
  if (hash.length <= start + end + 3) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

export function generateUniqueProductId(prefix = 'TC') {
  const year = new Date().getFullYear().toString().slice(-2);
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}${num}-${rand}`;
}

export function encodeQrPayload(product) {
  if (product?.verificationUrl) return product.verificationUrl;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4173';
  return `${origin}/verify/${encodeURIComponent(product?.id || product?.productId || '')}`;
}

export function parseQrPayload(rawText) {
  if (!rawText) return '';
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.id || parsed.productId) return String(parsed.id || parsed.productId).trim();
    } catch {
      // ignore JSON parse error
    }
  }
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const idParam = url.searchParams.get('id');
      if (idParam) return idParam.trim();
      const verifyMatch = url.pathname.match(/\/verify\/([^/]+)/i);
      if (verifyMatch && verifyMatch[1]) {
        return decodeURIComponent(verifyMatch[1]).trim();
      }
    }
  } catch {
    // not a URL
  }
  return trimmed;
}

export function mapHistoryToTimeline(historyRecords = [], product = null) {
  if (!Array.isArray(historyRecords) || historyRecords.length === 0) {
    return CANONICAL_STATUS_STAGES.map((stage, idx) => ({
      stageIndex: idx + 1,
      key: stage.key,
      title: stage.title,
      timestamp: idx === 0 ? product?.createdAt || null : null,
      location: idx === 0 ? product?.manufacturingLocation || 'Origin' : 'Awaiting Checkpoint',
      actor: idx === 0 ? product?.manufacturerName || 'Manufacturer' : 'Pending Operator',
      txHash: null,
      recordDigest: product?.integrityHash || null,
      verified: idx === 0 && Boolean(product),
      status: idx === 0 && product ? 'Recorded' : idx === 1 ? 'Pending' : 'Scheduled',
      notes: '',
    }));
  }

  // Render every recorded chronological DB history item cleanly, plus remaining future milestones if not yet Delivered
  const recordedItems = historyRecords.map((h, idx) => ({
    stageIndex: idx + 1,
    key: h._id || `${h.productId}-${idx}`,
    title:
      h.newStatus === 'Manufacturing'
        ? 'Product Manufactured'
        : h.newStatus === 'Quality Inspection'
        ? 'Quality Inspection Completed'
        : h.newStatus === 'In Warehouse'
        ? 'Product Received at Warehouse'
        : h.newStatus === 'In Transit'
        ? 'Shipment Dispatched'
        : h.newStatus === 'At Retailer'
        ? 'Product Reached Retailer'
        : h.newStatus === 'Delivered'
        ? 'Product Delivered to Customer'
        : `Checkpoint: ${h.newStatus}`,
    timestamp: h.timestamp,
    location: h.newLocation,
    previousLocation: h.previousLocation,
    previousStatus: h.previousStatus,
    newStatus: h.newStatus,
    actor: `${h.updatedByName}${h.updatedByRole ? ` (${h.updatedByRole})` : ''}`,
    txHash: h.transactionHash || null,
    recordDigest: h.recordDigest || null,
    verified: true,
    status: 'Recorded',
    notes: h.notes || '',
  }));

  const latestStatus = historyRecords[historyRecords.length - 1]?.newStatus;
  if (latestStatus !== 'Delivered') {
    const matchedIdx = CANONICAL_STATUS_STAGES.findIndex((s) => s.statusMatch === latestStatus);
    const remaining = CANONICAL_STATUS_STAGES.slice(Math.max(1, matchedIdx + 1));
    remaining.forEach((stage, offset) => {
      recordedItems.push({
        stageIndex: recordedItems.length + 1,
        key: `upcoming-${stage.key}`,
        title: stage.title,
        timestamp: null,
        location: 'Awaiting Checkpoint',
        actor: 'Authorized Supply Chain Partner',
        txHash: null,
        recordDigest: null,
        verified: false,
        status: offset === 0 ? 'Pending' : 'Scheduled',
        notes: '',
      });
    });
  }

  return recordedItems;
}

export function mapProductFromApi(apiProduct, historyRecords = []) {
  if (!apiProduct) return null;
  const id = apiProduct.productId || apiProduct.id;
  const name = apiProduct.productName || apiProduct.name;
  const manufacturer = apiProduct.manufacturerName || apiProduct.manufacturer;
  const origin = apiProduct.manufacturingLocation || apiProduct.origin;
  const status = apiProduct.currentStatus || apiProduct.status || 'Manufacturing';
  const mfgDateRaw = apiProduct.manufacturingDate || apiProduct.createdAt;
  const mfgDate = mfgDateRaw ? String(mfgDateRaw).split('T')[0] : '';

  const timeline = mapHistoryToTimeline(historyRecords, apiProduct);
  const completedStages =
    historyRecords.length > 0
      ? Math.min(6, historyRecords.length)
      : status === 'Delivered'
      ? 6
      : status === 'In Transit'
      ? 4
      : 1;

  return {
    _id: apiProduct._id,
    id,
    productId: id,
    name,
    productName: name,
    category: apiProduct.category,
    manufacturer,
    manufacturerName: manufacturer,
    manufacturerId: apiProduct.manufacturerId,
    origin,
    manufacturingLocation: origin,
    mfgDate,
    manufacturingDate: apiProduct.manufacturingDate,
    description: apiProduct.description || '',
    image: apiProduct.productImage || makeProductSvgDataUri(name, apiProduct.category, '#00FFA3'),
    qrCode: apiProduct.qrCode || '',
    verificationUrl: apiProduct.verificationUrl || encodeQrPayload({ id }),
    currentLocation: apiProduct.currentLocation || origin,
    status,
    currentStatus: status,
    verificationStatus: 'DB Verified',
    completedStages,
    integrityHash: apiProduct.integrityHash || null,
    blockchainTransactionHash: apiProduct.blockchainTransactionHash || null,
    blockchainStatus: apiProduct.blockchainStatus || 'PENDING_ONCHAIN_ANCHOR',
    createdAt: apiProduct.createdAt,
    timeline,
  };
}
