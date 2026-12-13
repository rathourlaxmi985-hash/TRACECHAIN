import mongoose from 'mongoose';
import { VALID_PRODUCT_STATUSES } from '../utils/validators.js';

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Unique productId is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    manufacturerName: {
      type: String,
      required: [true, 'Manufacturer name is required'],
      trim: true,
    },
    manufacturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Manufacturer user reference is required'],
    },
    manufacturingLocation: {
      type: String,
      required: [true, 'Manufacturing location is required'],
      trim: true,
    },
    manufacturingDate: {
      type: Date,
      required: [true, 'Manufacturing date is required'],
    },
    currentLocation: {
      type: String,
      required: [true, 'Current location is required'],
      trim: true,
    },
    currentStatus: {
      type: String,
      enum: {
        values: VALID_PRODUCT_STATUSES,
        message: 'Invalid product status',
      },
      default: 'Manufacturing',
    },
    productImage: {
      type: String,
      default: '',
    },
    qrCode: {
      type: String,
      required: true,
    },
    verificationUrl: {
      type: String,
      required: true,
    },
    // Kept null until real Solidity/Ethers.js smart-contract transaction is anchored
    blockchainTransactionHash: {
      type: String,
      default: null,
    },
    blockchainStatus: {
      type: String,
      enum: ['PENDING_ONCHAIN_ANCHOR', 'ONCHAIN_CONFIRMED'],
      default: 'PENDING_ONCHAIN_ANCHOR',
    },
    integrityHash: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

const Product = mongoose.model('Product', productSchema);
export default Product;
