import { useContext } from 'react';
import { Link, useNavigate } from 'react-router';
import { Trash2, ShoppingBag } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { motion } from 'motion/react';
import SEO from '../components/SEO';

export default function Cart() {
  const { cartItems, removeFromCart, updateQty } = useContext(CartContext);
  const navigate = useNavigate();

  const subtotal = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);
  const shipping = subtotal > 0 ? 200 : 0;
  const total = subtotal + shipping;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Your Cart | Aura Garments" />
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Shopping Cart</h1>
      
      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-lg">
          <ShoppingBag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h2 className="text-xl font-medium text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-black hover:bg-gray-800">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Cart Items */}
          <div className="w-full lg:w-2/3">
             <ul className="divide-y divide-gray-200 border-t border-b border-gray-200">
               {cartItems.map((item) => (
                 <motion.li 
                   key={`${item._id}-${item.selectedSize}-${item.selectedColor}`} 
                   layout 
                   initial={{ opacity: 0 }} 
                   animate={{ opacity: 1 }} 
                   exit={{ opacity: 0 }} 
                   className="py-6 flex"
                 >
                   <div className="flex-shrink-0 w-24 h-32 border border-gray-200 rounded-md overflow-hidden">
                     <img
                       src={item.images && item.images[0] ? item.images[0] : 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80'}
                       alt={item.title}
                       className="w-full h-full object-center object-cover"
                     />
                   </div>

                   <div className="ml-4 flex-1 flex flex-col justify-between items-start">
                     <div className="w-full flex justify-between">
                       <div>
                         <h3 className="text-base font-medium text-gray-900">
                           <Link to={`/product/${item._id}`}>{item.title}</Link>
                         </h3>
                         <p className="mt-1 text-sm text-gray-500">{item.selectedColor} {item.selectedSize ? `| Size: ${item.selectedSize}` : ''}</p>
                       </div>
                       <p className="text-base font-medium text-gray-900">Rs. {(item.price * item.qty).toFixed(2)}</p>
                     </div>
                     
                     <div className="w-full flex items-center justify-between mt-4">
                       <label htmlFor={`quantity-${item._id}`} className="sr-only">Quantity, {item.title}</label>
                       <select
                         id={`quantity-${item._id}`}
                         name={`quantity-${item._id}`}
                         value={item.qty}
                         onChange={(e) => updateQty(item._id, Number(e.target.value), item.selectedSize, item.selectedColor)}
                         className="max-w-full rounded-md border border-gray-300 py-1.5 text-base leading-5 font-medium text-gray-700 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-black focus:border-black sm:text-sm"
                       >
                          {[...Array(item.stock > 0 ? Math.min(item.stock, 10) : 0).keys()].map((x) => (
                            <option key={x + 1} value={x + 1}>
                              {x + 1}
                            </option>
                          ))}
                       </select>

                       <button
                         type="button"
                         onClick={() => removeFromCart(item._id, item.selectedSize, item.selectedColor)}
                         className="p-2 text-gray-400 hover:text-red-500"
                       >
                         <Trash2 className="h-5 w-5" aria-hidden="true" />
                       </button>
                     </div>
                   </div>
                 </motion.li>
               ))}
             </ul>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h2>
              <div className="flow-root">
                <dl className="-my-4 text-sm divide-y divide-gray-200">
                  <div className="py-4 flex items-center justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="font-medium text-gray-900">Rs. {subtotal.toFixed(2)}</dd>
                  </div>
                  <div className="py-4 flex items-center justify-between">
                    <dt className="text-gray-600">Shipping estimate</dt>
                    <dd className="font-medium text-gray-900">Rs. {shipping.toFixed(2)}</dd>
                  </div>
                  <div className="py-4 flex items-center justify-between">
                    <dt className="text-base font-bold text-gray-900">Order total</dt>
                    <dd className="text-base font-bold text-gray-900">Rs. {total.toFixed(2)}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="w-full bg-black border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
