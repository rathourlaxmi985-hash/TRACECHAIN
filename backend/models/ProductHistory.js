import mongoose from 'mongoose';

const productHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    previousLocation: {
      type: String,
      required: true,
      trim: true,
    },
    newLocation: {
      type: String,
      required: true,
      trim: true,
    },
    previousStatus: {
      type: String,
      required: true,
      trim: true,
    },
    newStatus: {
      type: String,
      required: true,
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedByName: {
      type: String,
      required: true,
      trim: true,
    },
    updatedByRole: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    // Reserved for future Solidity smart contract transaction hash
    transactionHash: {
      type: String,
      default: null,
    },
    recordDigest: {
      type: String,
      required: true,
    },
  },
  { versionKey: false }
);

// Enforce append-only immutability on historical records
function blockHistoryMutation() {
  throw new Error('ProductHistory records are immutable and cannot be modified or deleted.');
}

productHistorySchema.pre('updateOne', blockHistoryMutation);
productHistorySchema.pre('updateMany', blockHistoryMutation);
productHistorySchema.pre('findOneAndUpdate', blockHistoryMutation);
productHistorySchema.pre('deleteOne', blockHistoryMutation);
productHistorySchema.pre('deleteMany', blockHistoryMutation);
productHistorySchema.pre('findOneAndDelete', blockHistoryMutation);

const ProductHistory = mongoose.model('ProductHistory', productHistorySchema);
export default ProductHistory;
