import Product from '../models/Product.js';
import ProductHistory from '../models/ProductHistory.js';
import { normalizeProductId } from '../utils/validators.js';

export async function getProductHistory(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);
    const product = await Product.findOne({ productId: pid }).select(
      'productId productName manufacturerName currentStatus currentLocation'
    );

    if (!product) {
      res.status(404);
      return next(new Error(`Product "${pid}" not found.`));
    }

    const history = await ProductHistory.find({ productId: pid }).sort({ timestamp: 1 });

    return res.status(200).json({
      success: true,
      productId: pid,
      product,
      count: history.length,
      history,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllHistory(_req, res, next) {
  try {
    const history = await ProductHistory.find({})
      .sort({ timestamp: -1 })
      .limit(200);

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    return next(error);
  }
}
