import { Product } from '../types';

export const mockUsers = [
  { _id: 'mock_admin', name: 'Mock Admin', email: 'admin@admin.com', isAdmin: true, password: 'admin' },
  { _id: 'mock_user', name: 'Mock User', email: 'user@example.com', isAdmin: false, password: 'password' }
];

export const mockProducts: Product[] = [
  {
    _id: 'mock-1',
    title: 'Premium Cotton T-Shirt',
    price: 2999,
    description: 'Soft, breathable cotton with everyday comfort.',
    category: 'T-Shirts',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'White'],
    stock: 20,
    rating: 4.8,
    numReviews: 120,
  },
  {
    _id: 'mock-2',
    title: 'Vintage Denim Jacket',
    price: 8999,
    description: 'A timeless layer for daily wear and travel.',
    category: 'Jackets',
    images: ['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Blue', 'Black'],
    stock: 15,
    rating: 4.7,
    numReviews: 84,
  },
  {
    _id: 'mock-3',
    title: 'Linen Everyday Shorts',
    price: 1999,
    description: 'Lightweight comfort for warm days and casual looks.',
    category: 'Shorts',
    images: ['https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&q=80'],
    sizes: ['S', 'M', 'L'],
    colors: ['Beige', 'Khaki'],
    stock: 18,
    rating: 4.6,
    numReviews: 61,
  },
  {
    _id: 'mock-4',
    title: 'Classic Polo Shirt',
    price: 3499,
    description: 'Polished, breathable style that works for casual and smart occasions.',
    category: 'Polo Shirts',
    images: ['https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&q=80'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Navy', 'White'],
    stock: 27,
    rating: 4.9,
    numReviews: 95,
  },
];
