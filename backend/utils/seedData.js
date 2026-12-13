import dotenv from 'dotenv';
import { pathToFileURL } from 'url';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Shipment from '../models/Shipment.js';
import ProductHistory from '../models/ProductHistory.js';
import { computeRecordDigest } from './hashHelper.js';
import { generateProductQrDataUrl } from './qrGenerator.js';

dotenv.config();

export async function seedDatabase({ forceReset = false } = {}) {
  const existingUsers = await User.countDocuments();
  const existingProducts = await Product.countDocuments();

  if (!forceReset && (existingUsers > 0 || existingProducts > 0)) {
    return { seeded: false };
  }

  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Shipment.deleteMany({}),
    ]);
  }

  const manufacturer = await User.create({
    name: 'Elena Vance',
    email: 'manufacturer@tracechain.io',
    password: 'Password123!',
    role: 'Manufacturer',
    organization: 'NovaSilicon Foundry',
  });

  const distributor = await User.create({
    name: 'Marcus Chen',
    email: 'distributor@tracechain.io',
    password: 'Password123!',
    role: 'Distributor',
    organization: 'ApexGlobal Logistics',
  });

  await User.create({
    name: 'Aria Patel',
    email: 'customer@tracechain.io',
    password: 'Password123!',
    role: 'Customer',
    organization: 'Verified Buyer',
  });

  const sampleProducts = [
    {
      productId: 'TC-264821-NX9',
      productName: 'QuantumCore A18 Neural Processor',
      description: '3nm AI inference accelerator serialized at wafer-die level with cryptographic provenance.',
      category: 'Semiconductors & AI Hardware',
      manufacturerName: 'NovaSilicon Foundry',
      manufacturingLocation: 'Hsinchu, Taiwan',
      manufacturingDate: new Date('2026-11-18T08:30:00Z'),
      currentLocation: 'Austin AI Cluster Facility, USA',
      currentStatus: 'Delivered',
    },
    {
      productId: 'TC-265104-BIO',
      productName: 'CryoVax-9 Biologic Cold-Chain Batch',
      description: 'Temperature-monitored biologic vials maintained at -70C across every logistics checkpoint.',
      category: 'Pharmaceuticals & Biologics',
      manufacturerName: 'AetherBio Therapeutics',
      manufacturingLocation: 'Basel, Switzerland',
      manufacturingDate: new Date('2026-12-01T09:00:00Z'),
      currentLocation: 'London Heathrow Pharma Gateway',
      currentStatus: 'In Transit',
    },
    {
      productId: 'TC-263910-CHR',
      productName: 'Chronos Tourbillon Titanium Ed.',
      description: 'Limited-edition mechanical tourbillon timepiece paired with verifiable TraceChain provenance.',
      category: 'Luxury & Collectibles',
      manufacturerName: 'Vanguard Horology Geneva',
      manufacturingLocation: 'Geneva, Switzerland',
      manufacturingDate: new Date('2026-11-10T11:00:00Z'),
      currentLocation: 'Private Collector Custody, NY',
      currentStatus: 'Delivered',
    },
    {
      productId: 'TC-266290-EV8',
      productName: 'SolidState 98kWh EV Battery Pack',
      description: 'Cobalt-free solid-state automotive battery module with EU Battery Passport compliance.',
      category: 'EV & Clean Energy',
      manufacturerName: 'VoltForge Mobility',
      manufacturingLocation: 'Munich, Germany',
      manufacturingDate: new Date('2026-12-04T07:45:00Z'),
      currentLocation: 'Rotterdam Port Automated Depot',
      currentStatus: 'In Transit',
    },
    {
      productId: 'TC-267450-ROB',
      productName: 'Dexter-7 Surgical Actuator Module',
      description: 'Sub-millimeter haptic servo actuator for robotic surgery suites undergoing QA certification.',
      category: 'Aerospace & Robotics',
      manufacturerName: 'Kinetix Robotics',
      manufacturingLocation: 'Bengaluru, India',
      manufacturingDate: new Date('2026-12-10T10:15:00Z'),
      currentLocation: 'Bengaluru Electronic City Fab',
      currentStatus: 'Manufacturing',
    },
  ];

  for (const item of sampleProducts) {
    const { verificationUrl, qrDataUrl } = await generateProductQrDataUrl(item.productId);
    const integrityHash = computeRecordDigest({
      productId: item.productId,
      productName: item.productName,
      manufacturerId: String(manufacturer._id),
    });

    const product = await Product.create({
      ...item,
      manufacturerId: manufacturer._id,
      qrCode: qrDataUrl,
      verificationUrl,
      blockchainTransactionHash: null,
      blockchainStatus: 'PENDING_ONCHAIN_ANCHOR',
      integrityHash,
    });

    await ProductHistory.create({
      productId: item.productId,
      previousLocation: 'Origin Foundry',
      newLocation: item.manufacturingLocation,
      previousStatus: 'None',
      newStatus: 'Manufacturing',
      updatedBy: manufacturer._id,
      updatedByName: item.manufacturerName,
      updatedByRole: 'Manufacturer',
      notes: 'Genesis manufacturing registration recorded.',
      timestamp: item.manufacturingDate,
      transactionHash: null,
      recordDigest: computeRecordDigest({ pid: item.productId, stage: 1 }),
    });

    if (item.currentStatus !== 'Manufacturing') {
      await Shipment.create({
        productId: item.productId,
        productRef: product._id,
        sender: item.manufacturerName,
        receiver: item.currentLocation,
        sourceLocation: item.manufacturingLocation,
        destinationLocation: item.currentLocation,
        currentLocation: item.currentLocation,
        transportMethod: 'Air Freight',
        shipmentDate: new Date(item.manufacturingDate.getTime() + 36 * 3600 * 1000),
        expectedDelivery: new Date(item.manufacturingDate.getTime() + 120 * 3600 * 1000),
        shipmentStatus: item.currentStatus === 'Delivered' ? 'Delivered' : 'In Transit',
        updatedBy: distributor._id,
      });

      await ProductHistory.create({
        productId: item.productId,
        previousLocation: item.manufacturingLocation,
        newLocation: item.currentLocation,
        previousStatus: 'Manufacturing',
        newStatus: item.currentStatus,
        updatedBy: distributor._id,
        updatedByName: distributor.organization,
        updatedByRole: 'Distributor',
        notes: `Logistics checkpoint updated to ${item.currentStatus}.`,
        timestamp: new Date(item.manufacturingDate.getTime() + 48 * 3600 * 1000),
        transactionHash: null,
        recordDigest: computeRecordDigest({ pid: item.productId, stage: 2 }),
      });
    }
  }

  console.log('Seeded initial TRACECHAIN demo accounts & products.');
  return { seeded: true };
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  connectDB()
    .then(() => seedDatabase({ forceReset: true }))
    .then(() => {
      console.log('Demo accounts:');
      console.log('  Manufacturer: manufacturer@tracechain.io / Password123!');
      console.log('  Distributor:  distributor@tracechain.io  / Password123!');
      console.log('  Customer:     customer@tracechain.io     / Password123!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
