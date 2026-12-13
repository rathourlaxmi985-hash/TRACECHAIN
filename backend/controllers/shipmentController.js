import Product from '../models/Product.js';
import ProductHistory from '../models/ProductHistory.js';
import Shipment from '../models/Shipment.js';
import { computeRecordDigest } from '../utils/hashHelper.js';
import { VALID_SHIPMENT_STATUSES, normalizeProductId } from '../utils/validators.js';

function mapShipmentStatusToProductStatus(shipmentStatus) {
  if (shipmentStatus === 'Delivered') return 'Delivered';
  if (shipmentStatus === 'In Transit' || shipmentStatus === 'Delayed') return 'In Transit';
  return 'In Warehouse';
}

export async function createShipment(req, res, next) {
  try {
    const {
      productId,
      sender,
      receiver,
      sourceLocation,
      destinationLocation,
      transportMethod,
      shipmentDate,
      expectedDelivery,
      shipmentStatus,
    } = req.body;

    if (!productId || !sender || !receiver || !sourceLocation || !destinationLocation || !transportMethod || !expectedDelivery) {
      res.status(400);
      return next(
        new Error(
          'productId, sender, receiver, sourceLocation, destinationLocation, transportMethod, and expectedDelivery are required.'
        )
      );
    }

    const pid = normalizeProductId(productId);
    const product = await Product.findOne({ productId: pid });
    if (!product) {
      res.status(404);
      return next(new Error(`Product "${pid}" does not exist.`));
    }

    if (
      req.user.role === 'Manufacturer' &&
      String(product.manufacturerId) !== String(req.user._id)
    ) {
      res.status(403);
      return next(new Error('Unauthorized: You can only create shipments for your own products.'));
    }

    const status = shipmentStatus || 'In Transit';
    if (!VALID_SHIPMENT_STATUSES.includes(status)) {
      res.status(400);
      return next(
        new Error(`Invalid shipmentStatus. Allowed: ${VALID_SHIPMENT_STATUSES.join(', ')}`)
      );
    }

    const shipment = await Shipment.create({
      productId: pid,
      productRef: product._id,
      sender: String(sender).trim(),
      receiver: String(receiver).trim(),
      sourceLocation: String(sourceLocation).trim(),
      destinationLocation: String(destinationLocation).trim(),
      currentLocation: String(sourceLocation).trim(),
      transportMethod: String(transportMethod).trim(),
      shipmentDate: shipmentDate ? new Date(shipmentDate) : new Date(),
      expectedDelivery: new Date(expectedDelivery),
      shipmentStatus: status,
      updatedBy: req.user._id,
    });

    const prevLocation = product.currentLocation;
    const prevStatus = product.currentStatus;
    const nextProductStatus = mapShipmentStatusToProductStatus(status);

    product.currentLocation = String(sourceLocation).trim();
    product.currentStatus = nextProductStatus;
    await product.save();

    const digest = computeRecordDigest({
      productId: pid,
      shipmentId: String(shipment._id),
      previousLocation: prevLocation,
      newLocation: product.currentLocation,
      previousStatus: prevStatus,
      newStatus: nextProductStatus,
      updatedBy: String(req.user._id),
      at: Date.now(),
    });

    const historyEntry = await ProductHistory.create({
      productId: pid,
      previousLocation: prevLocation,
      newLocation: product.currentLocation,
      previousStatus: prevStatus,
      newStatus: nextProductStatus,
      updatedBy: req.user._id,
      updatedByName: req.user.organization || req.user.name,
      updatedByRole: req.user.role,
      notes: `Shipment dispatched via ${transportMethod} (${sender} → ${receiver}).`,
      transactionHash: null,
      recordDigest: digest,
    });

    return res.status(201).json({
      success: true,
      message: 'Shipment created and product history updated.',
      shipment,
      product,
      historyEntry,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllShipments(req, res, next) {
  try {
    const { status, productId } = req.query;
    const filter = {};
    if (status && status !== 'ALL') filter.shipmentStatus = status;
    if (productId) filter.productId = normalizeProductId(productId);

    const shipments = await Shipment.find(filter)
      .populate('productRef', 'productName category manufacturerName')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getShipmentsByProductId(req, res, next) {
  try {
    const pid = normalizeProductId(req.params.productId);
    const shipments = await Shipment.find({ productId: pid }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      productId: pid,
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateShipment(req, res, next) {
  try {
    const { id } = req.params;
    const { shipmentStatus, currentLocation, destinationLocation, expectedDelivery, notes } = req.body;

    const shipment = await Shipment.findById(id);
    if (!shipment) {
      res.status(404);
      return next(new Error(`Shipment "${id}" not found.`));
    }

    const product = await Product.findOne({ productId: shipment.productId });
    if (!product) {
      res.status(404);
      return next(new Error(`Linked product "${shipment.productId}" not found.`));
    }

    if (
      req.user.role === 'Manufacturer' &&
      String(product.manufacturerId) !== String(req.user._id)
    ) {
      res.status(403);
      return next(new Error('Unauthorized: You can only update shipments for your own products.'));
    }

    if (shipmentStatus && !VALID_SHIPMENT_STATUSES.includes(shipmentStatus)) {
      res.status(400);
      return next(
        new Error(`Invalid shipmentStatus. Allowed: ${VALID_SHIPMENT_STATUSES.join(', ')}`)
      );
    }

    if (shipmentStatus) shipment.shipmentStatus = shipmentStatus;
    if (destinationLocation) shipment.destinationLocation = String(destinationLocation).trim();
    if (expectedDelivery) shipment.expectedDelivery = new Date(expectedDelivery);

    const resolvedLocation =
      (currentLocation && String(currentLocation).trim()) ||
      (shipmentStatus === 'Delivered' ? shipment.destinationLocation : shipment.currentLocation) ||
      product.currentLocation;

    shipment.currentLocation = resolvedLocation;
    shipment.updatedBy = req.user._id;
    await shipment.save();

    const prevLocation = product.currentLocation;
    const prevStatus = product.currentStatus;
    const nextProductStatus = shipmentStatus
      ? mapShipmentStatusToProductStatus(shipmentStatus)
      : product.currentStatus;

    product.currentLocation = resolvedLocation;
    product.currentStatus = nextProductStatus;
    await product.save();

    const digest = computeRecordDigest({
      productId: product.productId,
      shipmentId: String(shipment._id),
      previousLocation: prevLocation,
      newLocation: resolvedLocation,
      previousStatus: prevStatus,
      newStatus: nextProductStatus,
      updatedBy: String(req.user._id),
      at: Date.now(),
    });

    const historyEntry = await ProductHistory.create({
      productId: product.productId,
      previousLocation: prevLocation,
      newLocation: resolvedLocation,
      previousStatus: prevStatus,
      newStatus: nextProductStatus,
      updatedBy: req.user._id,
      updatedByName: req.user.organization || req.user.name,
      updatedByRole: req.user.role,
      notes:
        (notes && String(notes).trim()) ||
        `Shipment updated to ${shipment.shipmentStatus} at ${resolvedLocation}.`,
      transactionHash: null,
      recordDigest: digest,
    });

    return res.status(200).json({
      success: true,
      message: 'Shipment updated and history recorded.',
      shipment,
      product,
      historyEntry,
    });
  } catch (error) {
    return next(error);
  }
}
