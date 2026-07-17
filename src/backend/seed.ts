import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcryptjs from 'bcryptjs';
import User from './models/User';
import Product from './models/Product';

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI not set. Please configure your database connection.');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@aura.com',
      password: 'admin123', // Will be hashed by pre-save hook
      isAdmin: true,
    });

    const savedAdmin = await adminUser.save();
    console.log(`✅ Created admin user: ${savedAdmin.email}`);

    // Create test user
    const testUser = new User({
      name: 'Test Customer',
      email: 'customer@aura.com',
      password: 'customer123',
      isAdmin: false,
    });

    await testUser.save();
    console.log(`✅ Created test user: ${testUser.email}`);

    // Create products
    const products = [
      {
        title: 'Premium Cotton T-Shirt',
        description: 'High-quality 100% organic cotton t-shirt, perfect for everyday wear. Soft, breathable, and durable.',
        price: 2999,
        category: 'T-Shirts',
        stock: 50,
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Black', 'White', 'Gray', 'Navy'],
      },
      {
        title: 'Vintage Denim Jacket',
        description: 'Classic vintage-inspired denim jacket with authentic distressing. Perfect layering piece for any season.',
        price: 8999,
        category: 'Jackets',
        stock: 25,
        images: ['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Blue', 'Black', 'Light Blue'],
      },
      {
        title: 'Casual Linen Shorts',
        description: 'Lightweight linen shorts ideal for summer. Breathable fabric with comfortable fit.',
        price: 1999,
        category: 'Shorts',
        stock: 40,
        images: ['https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&q=80'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Beige', 'Khaki', 'White', 'Navy'],
      },
      {
        title: 'Elegant Evening Dress',
        description: 'Sophisticated evening dress perfect for special occasions. Premium silk blend fabric with elegant draping.',
        price: 12999,
        category: 'Dresses',
        stock: 15,
        images: ['https://images.unsplash.com/photo-1595777707802-21b287814b75?w=500&q=80'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Black', 'Red', 'Navy', 'Emerald'],
      },
      {
        title: 'Classic Polo Shirt',
        description: 'Timeless polo shirt made from premium cotton pique. Perfect for casual or semi-formal settings.',
        price: 3499,
        category: 'Polo Shirts',
        stock: 60,
        images: ['https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&q=80'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Black', 'White', 'Navy', 'Red', 'Green'],
      },
      {
        title: 'Stylish Blazer',
        description: 'Modern blazer designed for professional settings. Perfect fit with high-quality fabric construction.',
        price: 15999,
        category: 'Blazers',
        stock: 20,
        images: ['https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=500&q=80'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Black', 'Navy', 'Gray', 'Charcoal'],
      },
      {
        title: 'Comfortable Sweatshirt',
        description: 'Cozy sweatshirt perfect for cold weather. Premium fleece-lined for maximum warmth and comfort.',
        price: 4499,
        category: 'Sweatshirts',
        stock: 45,
        images: ['https://images.unsplash.com/photo-1556821552-9d63f0f50351?w=500&q=80'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Gray', 'Black', 'Navy', 'Burgundy', 'Forest Green'],
      },
      {
        title: 'Premium Jeans',
        description: 'High-quality denim jeans with perfect fit and durability. Classic style that works with any outfit.',
        price: 5999,
        category: 'Jeans',
        stock: 55,
        images: ['https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&q=80'],
        sizes: ['28', '30', '32', '34', '36', '38', '40'],
        colors: ['Dark Blue', 'Light Blue', 'Black', 'Gray'],
      },
    ];

    const savedProducts = await Product.insertMany(products);
    console.log(`✅ Created ${savedProducts.length} products`);

    console.log('\n📊 Seed Summary:');
    console.log('─────────────────────────────────────');
    console.log('Admin Email: admin@aura.com');
    console.log('Admin Password: admin123');
    console.log('Customer Email: customer@aura.com');
    console.log('Customer Password: customer123');
    console.log(`Total Products: ${savedProducts.length}`);
    console.log('─────────────────────────────────────\n');

    await mongoose.connection.close();
    console.log('✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
