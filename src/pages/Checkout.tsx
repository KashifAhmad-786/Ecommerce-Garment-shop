import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';

export default function Checkout() {
  const { user } = useContext(AuthContext);
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phoneNumber: '',
    address: '',
    city: '',
    postalCode: '',
  });

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login?redirect=checkout');
    }
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [user, navigate, cartItems]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
      const shippingPrice = 200;
      const totalPrice = itemsPrice + shippingPrice;

      const orderData = {
        orderItems: cartItems.map(item => ({
          name: item.title,
          qty: item.qty,
          image: item.images[0],
          price: item.price,
          product: item._id,
          size: item.selectedSize,
          color: item.selectedColor
        })),
        shippingAddress: formData,
        paymentMethod: 'Cash on Delivery',
        itemsPrice,
        shippingPrice,
        totalPrice,
      };

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.post('/api/orders', orderData, config);
      
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/profile');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error placing order');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Checkout | Aura Garments" />
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Checkout</h1>
      
      <div className="bg-gray-50 rounded-lg p-6 md:p-8">
        <h2 className="text-xl font-medium text-gray-900 mb-6">Cash on Delivery Details</h2>
        
        <form onSubmit={handlePlaceOrder} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" id="fullName" name="fullName" required value={formData.fullName} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border" />
            </div>
            <div>
               <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone Number</label>
               <input type="tel" id="phoneNumber" name="phoneNumber" required value={formData.phoneNumber} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border" />
            </div>
          </div>
          
          <div>
             <label htmlFor="address" className="block text-sm font-medium text-gray-700">Delivery Address</label>
             <input type="text" id="address" name="address" required value={formData.address} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
               <input type="text" id="city" name="city" required value={formData.city} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border" />
             </div>
             <div>
               <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">Postal Code</label>
               <input type="text" id="postalCode" name="postalCode" required value={formData.postalCode} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 py-2 px-3 shadow-sm focus:border-black focus:ring-black sm:text-sm border" />
             </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
             <button type="submit" className="w-full bg-black border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black">
               Place Order (Cash on Delivery)
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
