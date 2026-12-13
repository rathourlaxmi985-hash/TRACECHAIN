import Product from '../models/Product.js';
import ProductHistory from '../models/ProductHistory.js';
import Shipment from '../models/Shipment.js';
import { normalizeProductId } from '../utils/validators.js';

export async function verifyProduct(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);

    const product = await Product.findOne({ productId: pid }).populate(
      'manufacturerId',
      'name email role organization walletAddress createdAt'
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        verified: false,
        status: 'INVALID',
        productId: pid,
        message: `No authentic record found for Product ID "${pid}" in MongoDB.`,
        blockchainVerification: {
          connected: false,
          status: 'NOT_APPLICABLE',
          note: 'Smart contract integration is pending. Lookup performed against MongoDB off-chain records only.',
        },
      });
    }

    const [history, shipments] = await Promise.all([
      ProductHistory.find({ productId: pid }).sort({ timestamp: 1 }),
      Shipment.find({ productId: pid }).sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      success: true,
      verified: true,
      status: 'DATABASE_VERIFIED',
      message: 'Product record verified in TraceChain MongoDB database.',
      blockchainVerification: {
        connected: Boolean(product.blockchainTransactionHash),
        status: product.blockchainTransactionHash
          ? 'ONCHAIN_CONFIRMED'
          : 'PENDING_SMART_CONTRACT_INTEGRATION',
        transactionHash: product.blockchainTransactionHash,
        integrityHash: product.integrityHash,
        note: 'Database record verified. On-chain Solidity smart contract verification will be integrated in a future stage.',
      },
      product,
      manufacturer: product.manufacturerId,
      history,
      shipments,
    });
  } catch (error) {
    return next(error);
  }
}
