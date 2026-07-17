import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router';
import axios from 'axios';
import { Product } from '../types';
import { CartContext } from '../context/CartContext';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  
  const { addToCart } = useContext(CartContext);

  // Scroll to top on component mount or ID change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/api/products/${id}`);
        const product = response.data.data || response.data;
        setProduct(product);
        if (product.sizes && product.sizes.length > 0) setSelectedSize(product.sizes[0]);
        if (product.colors && product.colors.length > 0) setSelectedColor(product.colors[0]);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart({ ...product, qty, selectedSize, selectedColor });
      toast.success('Added to cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex justify-center">
        <div className="animate-pulse flex flex-col md:flex-row gap-12 w-full">
           <div className="w-full md:w-1/2 aspect-[4/5] bg-gray-200 rounded-lg"></div>
           <div className="w-full md:w-1/2 space-y-6 py-10">
              <div className="h-8 bg-gray-200 w-3/4 rounded"></div>
              <div className="h-6 bg-gray-200 w-1/4 rounded"></div>
              <div className="h-24 bg-gray-200 w-full rounded"></div>
           </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 text-2xl font-semibold">
        <SEO title="Product Not Found | Aura Garments" />
        Product not found
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO 
        title={`${product.title} | Aura Garments`} 
        description={product.description || `Buy ${product.title} at Aura Garments.`}
        image={product.images && product.images.length > 0 ? product.images[0] : undefined}
        type="product"
      />
      <div className="flex flex-col md:flex-row gap-12">
        {/* Images */}
        <div className="w-full md:w-1/2">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="aspect-[4/5] bg-gray-100 rounded-lg overflow-hidden"
          >
            <img 
              src={product.images && product.images.length > 0 ? product.images[0] : 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80'} 
              alt={product.title} 
              className="w-full h-full object-cover object-center"
            />
          </motion.div>
        </div>

        {/* Details */}
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <p className="text-sm text-gray-500 mb-2 uppercase tracking-wider">{product.category}</p>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-4">{product.title}</h1>
            <p className="text-2xl font-medium text-gray-900 mb-6">Rs. {product.price.toFixed(2)}</p>
            
            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="space-y-6 border-t border-b border-gray-200 py-6 mb-8">
              {/* Sizes */}
              {product.sizes && product.sizes.length > 0 && (
                 <div>
                   <h3 className="text-sm font-medium text-gray-900 mb-3">Select Size</h3>
                   <div className="flex gap-3">
                     {product.sizes.map((size) => (
                       <button
                         key={size}
                         onClick={() => setSelectedSize(size)}
                         className={`px-4 py-2 border text-sm font-medium rounded-md transition-colors ${
                           selectedSize === size 
                             ? 'border-black bg-black text-white' 
                             : 'border-gray-300 text-gray-700 hover:border-black'
                         }`}
                       >
                         {size}
                       </button>
                     ))}
                   </div>
                 </div>
              )}

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                 <div>
                   <h3 className="text-sm font-medium text-gray-900 mb-3">Select Color</h3>
                   <div className="flex gap-3">
                     {product.colors.map((color) => (
                       <button
                         key={color}
                         onClick={() => setSelectedColor(color)}
                         className={`px-4 py-2 border text-sm font-medium rounded-md transition-colors ${
                           selectedColor === color 
                             ? 'border-black bg-black text-white' 
                             : 'border-gray-300 text-gray-700 hover:border-black'
                         }`}
                       >
                         {color}
                       </button>
                     ))}
                   </div>
                 </div>
              )}
              
              {/* Quantity */}
              <div className="flex items-center gap-4">
                 <h3 className="text-sm font-medium text-gray-900 mt-2 mb-2">Quantity</h3>
                 <select 
                   value={qty} 
                   onChange={(e) => setQty(Number(e.target.value))}
                   className="mt-1 block w-24 rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-black focus:outline-none focus:ring-black sm:text-sm border"
                 >
                   {[...Array(product.stock > 0 ? Math.min(product.stock, 10) : 0).keys()].map((x) => (
                      <option key={x + 1} value={x + 1}>
                        {x + 1}
                      </option>
                    ))}
                 </select>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 flex justify-center items-center px-8 py-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white ${product.stock === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black'}`}
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
