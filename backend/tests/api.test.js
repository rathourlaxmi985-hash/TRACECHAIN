import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../server.js';

let mongod;
let app;
let manufacturerToken;
let otherManufacturerToken;
let distributorToken;
let customerToken;
let createdProductId;
let createdShipmentId;

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_tracechain_2026';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.FRONTEND_VERIFY_BASE_URL = 'http://localhost:3000/verify';

  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri, { dbName: 'tracechain' });
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('TRACECHAIN Backend Full Integration Tests', () => {
  it('GET /api/health returns healthy status without claiming active blockchain', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.blockchainIntegration, 'PENDING_SOLIDITY_ETHERS');
  });

  it('POST /api/auth/register & login work for Manufacturer, Distributor, Customer without exposing passwords', async () => {
    const mfgRes = await request(app).post('/api/auth/register').send({
      name: 'Elena Vance',
      email: 'elena@novasilicon.io',
      password: 'Password123!',
      role: 'Manufacturer',
      organization: 'NovaSilicon Foundry',
    });
    assert.equal(mfgRes.status, 201);
    assert.ok(mfgRes.body.token);
    assert.equal(mfgRes.body.user.role, 'Manufacturer');
    assert.equal(mfgRes.body.user.password, undefined);
    manufacturerToken = mfgRes.body.token;

    const mfg2Res = await request(app).post('/api/auth/register').send({
      name: 'Rival Corp',
      email: 'rival@othercorp.io',
      password: 'Password123!',
      role: 'Manufacturer',
      organization: 'OtherCorp',
    });
    assert.equal(mfg2Res.status, 201);
    otherManufacturerToken = mfg2Res.body.token;

    const distRes = await request(app).post('/api/auth/register').send({
      name: 'Marcus Chen',
      email: 'marcus@apexlogistics.io',
      password: 'Password123!',
      role: 'Distributor',
      organization: 'ApexGlobal Logistics',
    });
    assert.equal(distRes.status, 201);
    distributorToken = distRes.body.token;

    const custRes = await request(app).post('/api/auth/register').send({
      name: 'Aria Patel',
      email: 'aria@customer.io',
      password: 'Password123!',
      role: 'Customer',
    });
    assert.equal(custRes.status, 201);
    customerToken = custRes.body.token;

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'elena@novasilicon.io',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);
    assert.equal(loginRes.body.user.password, undefined);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${manufacturerToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'elena@novasilicon.io');
  });

  it('POST /api/products/register enforces Manufacturer-only authorization and generates QR URL', async () => {
    const forbidden = await request(app)
      .post('/api/products/register')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productName: 'Unauthorized Item',
        category: 'Electronics',
        manufacturingLocation: 'Nowhere',
      });
    assert.equal(forbidden.status, 403);

    const res = await request(app)
      .post('/api/products/register')
      .set('Authorization', `Bearer ${manufacturerToken}`)
      .send({
        productId: 'TC-TEST-001',
        productName: 'QuantumCore A18 Neural Processor',
        description: '3nm AI inference chip',
        category: 'Semiconductors & AI Hardware',
        manufacturingLocation: 'Hsinchu, Taiwan',
        manufacturingDate: '2026-12-01',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.product.productId, 'TC-TEST-001');
    assert.equal(res.body.product.verificationUrl, 'http://localhost:3000/verify/TC-TEST-001');
    assert.ok(res.body.product.qrCode.startsWith('data:image/png;base64,'));
    assert.equal(res.body.product.blockchainTransactionHash, null);
    assert.ok(res.body.product.integrityHash);
    createdProductId = res.body.product.productId;
  });

  it('GET /api/products and PUT /api/products/:productId work and block unauthorized manufacturers', async () => {
    const listRes = await request(app).get('/api/products?search=QuantumCore');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 1);

    const unauthorizedUpdate = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${otherManufacturerToken}`)
      .send({ currentLocation: 'Hijacked Hub' });
    assert.equal(unauthorizedUpdate.status, 403);

    const updateRes = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${manufacturerToken}`)
      .send({
        currentLocation: 'Taipei Cleanroom QA Lab',
        currentStatus: 'Quality Inspection',
        notes: 'Passed wafer metrology inspection.',
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.product.currentStatus, 'Quality Inspection');
  });

  it('POST /api/shipments & PUT /api/shipments/:id update shipment, product, and history', async () => {
    const createRes = await request(app)
      .post('/api/shipments')
      .set('Authorization', `Bearer ${distributorToken}`)
      .send({
        productId: createdProductId,
        sender: 'NovaSilicon Foundry',
        receiver: 'Austin AI Cluster',
        sourceLocation: 'Singapore Bonded Tech Vault',
        destinationLocation: 'Austin, USA',
        transportMethod: 'Air Freight',
        expectedDelivery: '2026-12-20',
        shipmentStatus: 'In Transit',
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.shipment.shipmentStatus, 'In Transit');
    assert.equal(createRes.body.product.currentStatus, 'In Transit');
    createdShipmentId = createRes.body.shipment._id;

    const updateRes = await request(app)
      .put(`/api/shipments/${createdShipmentId}`)
      .set('Authorization', `Bearer ${distributorToken}`)
      .send({
        shipmentStatus: 'Delivered',
        currentLocation: 'Austin AI Cluster Facility, USA',
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.shipment.shipmentStatus, 'Delivered');
    assert.equal(updateRes.body.product.currentStatus, 'Delivered');
  });

  it('GET /api/history/:productId returns chronological journey and prevents mutation', async () => {
    const res = await request(app).get(`/api/history/${createdProductId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.history.length, 4);
    assert.equal(res.body.history[0].newStatus, 'Manufacturing');
    assert.equal(res.body.history[1].newStatus, 'Quality Inspection');
    assert.equal(res.body.history[2].newStatus, 'In Transit');
    assert.equal(res.body.history[3].newStatus, 'Delivered');

    // No PUT/DELETE endpoint exists for /api/history
    const deleteAttempt = await request(app).delete(`/api/history/${createdProductId}`);
    assert.equal(deleteAttempt.status, 404);
  });

  it('GET /api/verify/:productId returns database-verified details or 404 invalid', async () => {
    const validRes = await request(app).get(`/api/verify/${createdProductId}`);
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.verified, true);
    assert.equal(validRes.body.status, 'DATABASE_VERIFIED');
    assert.equal(validRes.body.blockchainVerification.connected, false);
    assert.equal(validRes.body.history.length, 4);

    const invalidRes = await request(app).get('/api/verify/TC-DOES-NOT-EXIST');
    assert.equal(invalidRes.status, 404);
    assert.equal(invalidRes.body.verified, false);
    assert.equal(invalidRes.body.status, 'INVALID');
  });

  it('GET /api/dashboard/stats returns dynamic MongoDB aggregations', async () => {
    const statsRes = await request(app).get('/api/dashboard/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalRegisteredProducts, 1);
    assert.equal(statsRes.body.stats.deliveredProducts, 1);
    assert.equal(statsRes.body.stats.totalShipments, 1);
    assert.equal(statsRes.body.stats.totalTransactions, 4);
  });
});
