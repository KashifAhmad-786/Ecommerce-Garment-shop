import express, { Request, Response } from 'express';
import Product from '../models/Product';
import { protect, admin } from '../middleware/auth';

const router = express.Router();

// Validation helper
const validateProductData = (data: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push('Title is required and must be a non-empty string');
  }
  if (!data.price || typeof data.price !== 'number' || data.price <= 0) {
    errors.push('Price is required and must be a positive number');
  }
  if (!data.category || typeof data.category !== 'string') {
    errors.push('Category is required');
  }
  if (data.stock === undefined || typeof data.stock !== 'number' || data.stock < 0) {
    errors.push('Stock must be a non-negative number');
  }
  if (!Array.isArray(data.sizes)) {
    errors.push('Sizes must be an array');
  }
  if (!Array.isArray(data.colors)) {
    errors.push('Colors must be an array');
  }
  
  return { valid: errors.length === 0, errors };
};

// @route   GET /api/products
// @access  Public
// @query   page=1&limit=10&category=T-Shirts&search=shirt
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .limit(limit)
      .skip(skip)
      .lean();

    res.json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});


// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    
    res.json({ success: true, data: product });
  } catch (error) {
    if ((error as any).kind === 'ObjectId') {
      return res.status(400).json({ success: false, error: 'Invalid product ID' });
    }
    console.error('Error fetching product:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req: Request, res: Response) => {
  try {
    const { valid, errors } = validateProductData(req.body);
    
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }

    const product = new Product({
      title: req.body.title.trim(),
      price: req.body.price,
      description: req.body.description || '',
      images: req.body.images || [],
      category: req.body.category,
      stock: req.body.stock || 0,
      sizes: req.body.sizes || [],
      colors: req.body.colors || [],
    });

    const createdProduct = await product.save();
    res.status(201).json({ success: true, data: createdProduct });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, error: 'Error creating product' });
  }
});

// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req: Request, res: Response) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Validate if new data is provided
    if (Object.keys(req.body).length > 0) {
      const { valid, errors } = validateProductData({ ...product.toObject(), ...req.body });
      if (!valid) {
        return res.status(400).json({ success: false, errors });
      }
    }

    // Update fields
    if (req.body.title !== undefined) product.title = req.body.title;
    if (req.body.price !== undefined) product.price = req.body.price;
    if (req.body.description !== undefined) product.description = req.body.description;
    if (req.body.images !== undefined) product.images = req.body.images;
    if (req.body.category !== undefined) product.category = req.body.category;
    if (req.body.stock !== undefined) product.stock = req.body.stock;
    if (req.body.sizes !== undefined) product.sizes = req.body.sizes;
    if (req.body.colors !== undefined) product.colors = req.body.colors;

    const updatedProduct = await product.save();
    res.json({ success: true, data: updatedProduct });
  } catch (error) {
    if ((error as any).kind === 'ObjectId') {
      return res.status(400).json({ success: false, error: 'Invalid product ID' });
    }
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, error: 'Error updating product' });
  }
});

// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    await Product.deleteOne({ _id: product._id });
    res.json({ success: true, message: 'Product removed successfully' });
  } catch (error) {
    if ((error as any).kind === 'ObjectId') {
      return res.status(400).json({ success: false, error: 'Invalid product ID' });
    }
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, error: 'Error deleting product' });
  }
});

export default router;
