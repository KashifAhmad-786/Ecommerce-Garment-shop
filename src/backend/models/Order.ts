import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true, 
    ref: 'User' 
  },
  orderItems: [
    {
      name: { type: String, required: true },
      qty: { type: Number, required: true },
      image: { type: String },
      price: { type: Number, required: true },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product',
      },
      size: { type: String },
      color: { type: String },
    }
  ],
  shippingAddress: {
    fullName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
  },
  paymentMethod: { 
    type: String, 
    required: true, 
    default: 'Cash on Delivery' 
  },
  itemsPrice: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  shippingPrice: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  totalPrice: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  orderStatus: { 
    type: String, 
    required: true, 
    default: 'Pending', 
    enum: ['Pending', 'Shipped', 'Delivered', 'Cancelled']
  },
  deliveredAt: { 
    type: Date 
  },
  notes: {
    type: String
  }
}, { timestamps: true });

// Index for efficient queries
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
