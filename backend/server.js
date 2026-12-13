import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import connectDB, { getDbConnectionInfo } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import shipmentRoutes from './routes/shipmentRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import verifyRoutes from './routes/verifyRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

dotenv.config();

export function createApp() {
  const app = express();

  const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:3000',
  ].filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'TRACECHAIN Backend API',
      status: 'OK',
      database: getDbConnectionInfo(),
      blockchainIntegration: 'PENDING_SOLIDITY_ETHERS',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/shipments', shipmentRoutes);
  app.use('/api/history', historyRoutes);
  app.use('/api/verify', verifyRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Serve built React frontend in production / Render unified deployment
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const distPath = path.resolve(currentDir, '../dist');
  const shouldServeFrontend =
    process.env.SERVE_FRONTEND === 'true' || process.env.NODE_ENV === 'production';

  if (shouldServeFrontend && fs.existsSync(path.join(distPath, 'index.html'))) {
    app.use(express.static(distPath));
    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(async () => {
      await seedDatabase({ forceReset: false });
      app.listen(PORT, () => {
        console.log(`TRACECHAIN Backend running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server due to database error:', err.message);
      process.exit(1);
    });
}

export default app;
