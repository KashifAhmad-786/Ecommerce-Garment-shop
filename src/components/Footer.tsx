import { Link } from 'react-router';
import { ShoppingBag, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <ShoppingBag className="h-6 w-6 text-black" />
              <span className="font-bold text-lg tracking-tight">AURA GARMENTS</span>
            </Link>
            <p className="text-gray-500 text-sm mb-4">
              Premium quality modern apparel designed for everyday aesthetic and comfort.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-black"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-black"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-black"><Facebook className="h-5 w-5" /></a>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-sm tracking-wider uppercase mb-4">Shop</h3>
            <ul className="space-y-3">
              <li><Link to="/products" className="text-gray-500 hover:text-black text-sm">All Products</Link></li>
              <li><Link to="/products?category=T-Shirts" className="text-gray-500 hover:text-black text-sm">T-Shirts</Link></li>
              <li><Link to="/products?category=Hoodies" className="text-gray-500 hover:text-black text-sm">Hoodies</Link></li>
              <li><Link to="/products?category=Jackets" className="text-gray-500 hover:text-black text-sm">Jackets</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-sm tracking-wider uppercase mb-4">Support</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-500 hover:text-black text-sm">FAQ</a></li>
              <li><a href="#" className="text-gray-500 hover:text-black text-sm">Shipping & Returns</a></li>
              <li><a href="#" className="text-gray-500 hover:text-black text-sm">Contact Us</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-sm tracking-wider uppercase mb-4">Newsletter</h3>
            <p className="text-gray-500 text-sm mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <div className="flex max-w-md gap-2">
              <input type="email" placeholder="Enter your email" className="w-full min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black" />
              <button className="px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} Aura Garments. All rights reserved.</p>
          <div className="mt-4 md:mt-0 flex space-x-6 text-sm text-gray-500">
            <a href="#" className="hover:text-black">Privacy Policy</a>
            <a href="#" className="hover:text-black">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
