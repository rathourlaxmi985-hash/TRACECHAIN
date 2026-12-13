export const VALID_ROLES = ['Manufacturer', 'Distributor', 'Customer'];

export const VALID_PRODUCT_STATUSES = [
  'Manufacturing',
  'Quality Inspection',
  'In Warehouse',
  'In Transit',
  'At Retailer',
  'Delivered',
];

export const VALID_SHIPMENT_STATUSES = ['Pending', 'In Transit', 'Delivered', 'Delayed'];

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function normalizeProductId(id) {
  return String(id || '').trim().toUpperCase();
}
