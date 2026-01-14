import mongoose from 'mongoose';

const orderHistorySchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    required: true
  },
  changedAt: {
    type: Date,
    default: Date.now
  },
  note: String,
}, { timestamps: true });

export default mongoose.model('OrderHistory', orderHistorySchema);
