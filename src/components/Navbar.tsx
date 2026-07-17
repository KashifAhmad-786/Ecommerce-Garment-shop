import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ShoppingBag, User as UserIcon, Menu, X, LogOut, Settings } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <ShoppingBag className="h-8 w-8 text-black" />
              <span className="font-bold text-xl tracking-tight hidden sm:block">AURA GARMENTS</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-black transition-colors font-medium text-sm">Home</Link>
            <Link to="/products" className="text-gray-600 hover:text-black transition-colors font-medium text-sm">Shop</Link>
          </div>

          <div className="flex items-center space-x-6">
            {user ? (
              <div className="relative group flex items-center space-x-2">
                 <Link to={user.isAdmin ? "/admin/products" : "/profile"} className="text-gray-600 hover:text-black flex items-center gap-1">
                   <UserIcon className="h-5 w-5" />
                   <span className="text-sm font-medium hidden sm:block">{user.name.split(' ')[0]}</span>
                 </Link>
                 <button onClick={handleLogout} className="text-gray-600 hover:text-black ml-4" title="Logout">
                   <LogOut className="h-5 w-5" />
                 </button>
                 {user.isAdmin && (
                    <Link to="/admin/products" className="text-gray-600 hover:text-black ml-4" title="Admin Dashboard">
                      <Settings className="h-5 w-5" />
                    </Link>
                 )}
              </div>
            ) : (
              <Link to="/login" className="text-gray-600 hover:text-black transition-colors">
                <UserIcon className="h-5 w-5" />
              </Link>
            )}
            
            <Link to="/cart" className="text-gray-600 hover:text-black transition-colors relative">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button 
              className="md:hidden text-gray-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-gray-100 overflow-hidden bg-white"
          >
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-black hover:bg-gray-50 rounded-md">Home</Link>
              <Link to="/products" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-black hover:bg-gray-50 rounded-md">Shop</Link>
              {!user && <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-black hover:bg-gray-50 rounded-md">Login / Register</Link>}
              {user && user.isAdmin && <Link to="/admin/products" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-black hover:bg-gray-50 rounded-md">Admin Dashboard</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
