import express, { Request, Response } from 'express';
import Order from '../models/Order';
import { protect, admin } from '../middleware/auth';

const router = express.Router();

// Validation helper
const validateOrderData = (data: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!Array.isArray(data.orderItems) || data.orderItems.length === 0) {
    errors.push('Order items must be a non-empty array');
  }
  
  if (!data.shippingAddress || typeof data.shippingAddress !== 'object') {
    errors.push('Shipping address is required');
  } else {
    const { fullName, phoneNumber, address, city, postalCode } = data.shippingAddress;
    if (!fullName) errors.push('Full name is required');
    if (!phoneNumber) errors.push('Phone number is required');
    if (!address) errors.push('Address is required');
    if (!city) errors.push('City is required');
    if (!postalCode) errors.push('Postal code is required');
  }
  
  if (!data.totalPrice || typeof data.totalPrice !== 'number' || data.totalPrice <= 0) {
    errors.push('Total price must be a positive number');
  }
  
  return { valid: errors.length === 0, errors };
};

// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req: Request & { user?: any }, res: Response) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    const { valid, errors } = validateOrderData(req.body);
    
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    const order = new Order({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      itemsPrice,
      shippingPrice,
      totalPrice,
      orderStatus: 'Pending',
    });

    const createdOrder = await order.save();
    const populatedOrder = await createdOrder.populate('user', 'name email');
    
    res.status(201).json({ success: true, data: populatedOrder });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, error: 'Error creating order' });
  }
});

// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req: Request & { user?: any }, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await Order.countDocuments({ user: req.user._id });
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ success: false, error: 'Error fetching orders' });
  }
});

// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protect, admin, async (req: Request & { user?: any }, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await Order.countDocuments();
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ success: false, error: 'Error fetching orders' });
  }
});

// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req: Request & { user?: any }, res: Response) => {
  try {
    const { orderStatus } = req.body;

    if (!orderStatus || !['Pending', 'Shipped', 'Delivered', 'Cancelled'].includes(orderStatus)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid order status. Must be: Pending, Shipped, Delivered, or Cancelled' 
      });
    }

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    order.orderStatus = orderStatus;
    
    if (orderStatus === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    } else if (orderStatus === 'Cancelled') {
      order.isDelivered = false;
      order.deliveredAt = undefined;
    }

    const updatedOrder = await order.save();
    const populatedOrder = await updatedOrder.populate('user', 'name email');
    
    res.json({ success: true, data: populatedOrder });
  } catch (error) {
    if ((error as any).kind === 'ObjectId') {
      return res.status(400).json({ success: false, error: 'Invalid order ID' });
    }
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, error: 'Error updating order status' });
  }
});

// @route   GET /api/orders/:id
// @access  Private
router.get('/:id', protect, async (req: Request & { user?: any }, res: Response) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ success: false, error: 'Not authorized to view this order' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    if ((error as any).kind === 'ObjectId') {
      return res.status(400).json({ success: false, error: 'Invalid order ID' });
    }
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, error: 'Error fetching order' });
  }
});

export default router;
