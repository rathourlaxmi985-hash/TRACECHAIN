import Product from '../models/Product.js';
import ProductHistory from '../models/ProductHistory.js';
import Shipment from '../models/Shipment.js';
import { computeRecordDigest, generateProductCode } from '../utils/hashHelper.js';
import { generateProductQrDataUrl } from '../utils/qrGenerator.js';
import { VALID_PRODUCT_STATUSES, normalizeProductId } from '../utils/validators.js';

export async function registerProduct(req, res, next) {
  try {
    const {
      productId,
      productName,
      description,
      category,
      manufacturerName,
      manufacturingLocation,
      manufacturingDate,
      currentLocation,
      productImage,
    } = req.body;

    if (!productName || !category || !manufacturingLocation) {
      res.status(400);
      return next(
        new Error('productName, category, and manufacturingLocation are required.')
      );
    }

    const finalProductId = productId
      ? normalizeProductId(productId)
      : generateProductCode('TC');

    const duplicate = await Product.findOne({ productId: finalProductId });
    if (duplicate) {
      res.status(409);
      return next(new Error(`Product with ID "${finalProductId}" already exists.`));
    }

    const resolvedManufacturerName =
      (manufacturerName && String(manufacturerName).trim()) ||
      req.user.organization ||
      req.user.name;

    const resolvedMfgDate = manufacturingDate ? new Date(manufacturingDate) : new Date();
    if (Number.isNaN(resolvedMfgDate.getTime())) {
      res.status(400);
      return next(new Error('Invalid manufacturingDate format.'));
    }

    const resolvedLocation = (currentLocation || manufacturingLocation).trim();
    const { verificationUrl, qrDataUrl } = await generateProductQrDataUrl(finalProductId);

    const integrityHash = computeRecordDigest({
      productId: finalProductId,
      productName: productName.trim(),
      manufacturerId: String(req.user._id),
      manufacturingLocation: manufacturingLocation.trim(),
      manufacturingDate: resolvedMfgDate.toISOString(),
    });

    const product = await Product.create({
      productId: finalProductId,
      productName: productName.trim(),
      description: description ? String(description).trim() : '',
      category: String(category).trim(),
      manufacturerName: resolvedManufacturerName,
      manufacturerId: req.user._id,
      manufacturingLocation: manufacturingLocation.trim(),
      manufacturingDate: resolvedMfgDate,
      currentLocation: resolvedLocation,
      currentStatus: 'Manufacturing',
      productImage: productImage ? String(productImage) : '',
      qrCode: qrDataUrl,
      verificationUrl,
      blockchainTransactionHash: null,
      blockchainStatus: 'PENDING_ONCHAIN_ANCHOR',
      integrityHash,
    });

    const historyDigest = computeRecordDigest({
      productId: finalProductId,
      previousLocation: 'Origin Foundry',
      newLocation: resolvedLocation,
      previousStatus: 'None',
      newStatus: 'Manufacturing',
      updatedBy: String(req.user._id),
    });

    const initialHistory = await ProductHistory.create({
      productId: finalProductId,
      previousLocation: 'Origin Foundry',
      newLocation: resolvedLocation,
      previousStatus: 'None',
      newStatus: 'Manufacturing',
      updatedBy: req.user._id,
      updatedByName: resolvedManufacturerName,
      updatedByRole: req.user.role,
      notes: 'Product registered at manufacturing origin.',
      transactionHash: null,
      recordDigest: historyDigest,
    });

    return res.status(201).json({
      success: true,
      message: 'Product registered successfully and QR verification passport generated.',
      product,
      initialHistory,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProducts(req, res, next) {
  try {
    const { search, status, category, manufacturerId } = req.query;
    const filter = {};

    if (status && status !== 'All Products' && status !== 'ALL') {
      filter.currentStatus = status;
    }
    if (category && category !== 'ALL') {
      filter.category = category;
    }
    if (manufacturerId) {
      filter.manufacturerId = manufacturerId;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { productId: regex },
        { productName: regex },
        { manufacturerName: regex },
        { currentLocation: regex },
        { manufacturingLocation: regex },
        { category: regex },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);
    const product = await Product.findOne({ productId: pid }).populate(
      'manufacturerId',
      'name email role organization walletAddress'
    );

    if (!product) {
      res.status(404);
      return next(new Error(`Product "${pid}" not found.`));
    }

    const [history, shipments] = await Promise.all([
      ProductHistory.find({ productId: pid }).sort({ timestamp: 1 }),
      Shipment.find({ productId: pid }).sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      success: true,
      product,
      history,
      shipments,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);
    const product = await Product.findOne({ productId: pid });

    if (!product) {
      res.status(404);
      return next(new Error(`Product "${pid}" not found.`));
    }

    // Manufacturers can only update products they registered; Distributors can update location/status
    if (
      req.user.role === 'Manufacturer' &&
      String(product.manufacturerId) !== String(req.user._id)
    ) {
      res.status(403);
      return next(new Error('Unauthorized: You can only update products you registered.'));
    }

    const {
      productName,
      description,
      category,
      currentLocation,
      currentStatus,
      productImage,
      notes,
    } = req.body;

    if (currentStatus && !VALID_PRODUCT_STATUSES.includes(currentStatus)) {
      res.status(400);
      return next(
        new Error(`Invalid status. Allowed values: ${VALID_PRODUCT_STATUSES.join(', ')}`)
      );
    }

    const prevLocation = product.currentLocation;
    const prevStatus = product.currentStatus;

    if (req.user.role === 'Manufacturer') {
      if (productName !== undefined) product.productName = String(productName).trim();
      if (description !== undefined) product.description = String(description).trim();
      if (category !== undefined) product.category = String(category).trim();
      if (productImage !== undefined) product.productImage = String(productImage);
    }

    if (currentLocation !== undefined && String(currentLocation).trim()) {
      product.currentLocation = String(currentLocation).trim();
    }
    if (currentStatus !== undefined) {
      product.currentStatus = currentStatus;
    }

    await product.save();

    let historyEntry = null;
    if (prevLocation !== product.currentLocation || prevStatus !== product.currentStatus) {
      const digest = computeRecordDigest({
        productId: pid,
        previousLocation: prevLocation,
        newLocation: product.currentLocation,
        previousStatus: prevStatus,
        newStatus: product.currentStatus,
        updatedBy: String(req.user._id),
        at: Date.now(),
      });

      historyEntry = await ProductHistory.create({
        productId: pid,
        previousLocation: prevLocation,
        newLocation: product.currentLocation,
        previousStatus: prevStatus,
        newStatus: product.currentStatus,
        updatedBy: req.user._id,
        updatedByName: req.user.organization || req.user.name,
        updatedByRole: req.user.role,
        notes: notes ? String(notes).trim() : 'Product location/status updated.',
        transactionHash: null,
        recordDigest: digest,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
      historyEntry,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);
    const product = await Product.findOne({ productId: pid });

    if (!product) {
      res.status(404);
      return next(new Error(`Product "${pid}" not found.`));
    }

    if (String(product.manufacturerId) !== String(req.user._id)) {
      res.status(403);
      return next(new Error('Unauthorized: Only the registering manufacturer can delete this product.'));
    }

    await Promise.all([
      Product.deleteOne({ _id: product._id }),
      Shipment.deleteMany({ productId: pid }),
    ]);

    return res.status(200).json({
      success: true,
      message: `Product "${pid}" removed successfully.`,
    });
  } catch (error) {
    return next(error);
  }
}
