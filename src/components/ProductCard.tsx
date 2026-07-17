import React from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Product } from '../types';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="group flex flex-col"
    >
      <Link to={`/product/${product._id}`} className="block relative aspect-[4/5] bg-gray-100 overflow-hidden mb-4 rounded-lg">
        <img 
          src={product.images && product.images.length > 0 ? product.images[0] : 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80'} 
          alt={product.title} 
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-in-out"
        />
        {/* Hover overlay for quick view could go here */}
      </Link>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-start">
          <Link to={`/product/${product._id}`}>
            <h3 className="text-sm font-medium text-gray-900 hover:underline">{product.title}</h3>
          </Link>
          <p className="text-sm font-semibold text-gray-900">Rs. {product.price.toFixed(2)}</p>
        </div>
        <p className="text-xs text-gray-500">{product.category}</p>
      </div>
    </motion.div>
  );
}
