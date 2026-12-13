import Product from '../models/Product.js';
import ProductHistory from '../models/ProductHistory.js';
import Shipment from '../models/Shipment.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalRegisteredProducts,
      totalVerifiedProducts,
      productsInTransit,
      deliveredProducts,
      manufacturingProducts,
      totalShipments,
      totalTransactions,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ integrityHash: { $exists: true, $ne: '' } }),
      Product.countDocuments({ currentStatus: 'In Transit' }),
      Product.countDocuments({ currentStatus: 'Delivered' }),
      Product.countDocuments({ currentStatus: 'Manufacturing' }),
      Shipment.countDocuments(),
      ProductHistory.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalRegisteredProducts,
        totalVerifiedProducts,
        productsInTransit,
        deliveredProducts,
        manufacturingProducts,
        totalShipments,
        totalTransactions,
      },
    });
  } catch (error) {
    return next(error);
  }
}
