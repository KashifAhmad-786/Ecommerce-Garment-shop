import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import axios from 'axios';
import { Truck, Award, ShieldCheck, RotateCcw, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';
import { Product } from '../types';
import { mockProducts } from '../backend/mockData';

const benefits = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On all orders over $100. Automatically applied at checkout.',
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Crafted from sustainable, organic, and long-lasting fabrics.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    description: 'SSL-encrypted checkouts supporting all major cards and gateways.',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: '30-day hassle-free returns and exchanges on all unworn items.',
  },
];

const testimonials = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    location: 'New York, NY',
    rating: 5,
    text: "The quality of these organic t-shirts is unmatched. They are incredibly soft, fit perfectly, and don't shrink in the wash. Highly recommend Aura!",
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80',
    verified: true,
  },
  {
    id: 2,
    name: 'Michael Chen',
    location: 'San Francisco, CA',
    rating: 5,
    text: "Outstanding customer service and super-fast delivery! The bomber jacket fits like a glove, and the attention to detail is evident in the stitching.",
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    verified: true,
  },
  {
    id: 3,
    name: 'Elena Rostova',
    location: 'Austin, TX',
    rating: 5,
    text: "I love their commitment to sustainability. Knowing that my purchases are made from ethical, eco-friendly materials makes me feel good about wearing them.",
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    verified: true,
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('/api/products');
        const allProducts = response.data.data || [];
        if (Array.isArray(allProducts) && allProducts.length > 0) {
          setProducts(allProducts.slice(0, 4));
        } else {
          setProducts(mockProducts.slice(0, 4));
        }
      } catch (error) {
        console.error('Failed to load products, using fallback data:', error);
        setProducts(mockProducts.slice(0, 4));
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="flex flex-col">
      <SEO 
        title="Aura Garments | Redefining Everyday Wear" 
        description="Shop the latest collection of premium modern apparel. T-shirts, jackets, and accessories designed for supreme comfort and aesthetic appeal." 
      />
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] w-full bg-gray-100 flex items-center overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <img 
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80" 
            alt="Hero Fashion" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/20"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl text-white"
          >
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">Redefine Your<br/>Everyday Style.</h1>
            <p className="text-lg md:text-xl font-medium mb-8 max-w-lg">Premium garments crafted for modern aesthetics. Discover our new collection.</p>
            <Link to="/products" className="inline-flex items-center justify-center px-8 py-4 text-base font-medium text-black bg-white hover:bg-gray-100 transition-colors rounded-md shadow-lg">
              Shop Collection
            </Link>
          </motion.div>
        </div>
      </section>

{/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Trending Now</h2>
            <p className="text-gray-500 mt-2">Discover our most popular picks.</p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-black hover:underline hidden sm:block">View All</Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => (
               <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="w-full aspect-[4/5] bg-gray-200 rounded-lg"></div>
                  <div className="h-4 bg-gray-200 w-3/4 rounded"></div>
                  <div className="h-4 bg-gray-200 w-1/4 rounded"></div>
               </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
        <div className="mt-8 text-center sm:hidden">
            <Link to="/products" className="text-sm font-semibold text-black underline">View All Products</Link>
        </div>
      </section>

      {/* Brand Benefits Section */}
      <section className="border-y border-gray-100 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="flex flex-col items-center text-center p-6 rounded-2xl hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-black text-white mb-4 shadow-sm">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed max-w-[250px]">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-12">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/products?category=T-Shirts" className="group relative h-80 overflow-hidden rounded-lg">
              <img src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80" alt="T-Shirts" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white text-2xl font-bold tracking-widest uppercase">T-Shirts</span>
              </div>
            </Link>
            <Link to="/products?category=Jackets" className="group relative h-80 overflow-hidden rounded-lg">
              <img src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=500&q=80" alt="Jackets" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white text-2xl font-bold tracking-widest uppercase">Jackets</span>
              </div>
            </Link>
            <Link to="/products?category=Accessories" className="group relative h-80 overflow-hidden rounded-lg">
              <img src="https://images.unsplash.com/photo-1523206489230-c012c64b2b48?auto=format&fit=crop&w=500&q=80" alt="Accessories" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white text-2xl font-bold tracking-widest uppercase">Accessories</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-white py-20 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">What Our Community Says</h2>
            <p className="text-gray-500 mt-3 text-lg">Real feedback from verified purchasers who love our quality and style.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
              >
                <div>
                  {/* Rating stars */}
                  <div className="flex items-center gap-1 mb-5">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 italic leading-relaxed mb-6">"{testimonial.text}"</p>
                </div>
                <div className="flex items-center gap-4 border-t border-gray-50 pt-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-200"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-gray-900 text-sm">{testimonial.name}</span>
                      {testimonial.verified && (
                        <span className="inline-flex items-center text-[10px] font-medium bg-green-50 text-green-700 px-1.5 py-0.5 rounded border border-green-200/50">
                          Verified
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">{testimonial.location}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
