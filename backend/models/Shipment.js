import mongoose from 'mongoose';
import { VALID_SHIPMENT_STATUSES } from '../utils/validators.js';

const shipmentSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    productRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    sender: {
      type: String,
      required: [true, 'Sender is required'],
      trim: true,
    },
    receiver: {
      type: String,
      required: [true, 'Receiver is required'],
      trim: true,
    },
    sourceLocation: {
      type: String,
      required: [true, 'Source location is required'],
      trim: true,
    },
    destinationLocation: {
      type: String,
      required: [true, 'Destination location is required'],
      trim: true,
    },
    currentLocation: {
      type: String,
      trim: true,
    },
    transportMethod: {
      type: String,
      required: [true, 'Transport method is required'],
      trim: true,
    },
    shipmentDate: {
      type: Date,
      required: [true, 'Shipment date is required'],
      default: Date.now,
    },
    expectedDelivery: {
      type: Date,
      required: [true, 'Expected delivery date is required'],
    },
    shipmentStatus: {
      type: String,
      enum: {
        values: VALID_SHIPMENT_STATUSES,
        message: 'Invalid shipment status',
      },
      default: 'Pending',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

const Shipment = mongoose.model('Shipment', shipmentSchema);
export default Shipment;
