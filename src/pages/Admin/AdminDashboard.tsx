import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Product } from '../../types';
import SEO from '../../components/SEO';

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('products');
  const [productSearchQuery, setProductSearchQuery] = useState('');
  
  // Product Form State
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [formData, setFormData] = useState<{
    title: string; price: number; description: string; category: string; stock: number;
    images: string[]; sizes: string; colors: string;
  }>({
    title: '', price: 0, description: '', category: 'T-Shirts', stock: 10,
    images: [], sizes: 'S,M,L', colors: 'Black,White'
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    Promise.all(files.map(file => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            resolve(dataUrl);
          };
          img.onerror = reject;
          if (event.target?.result) {
            img.src = event.target.result as string;
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    })).then(base64Images => {
      setFormData(prev => ({ ...prev, images: [...prev.images, ...base64Images] }));
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  useEffect(() => {
    if (!user || !user.isAdmin) {
      navigate('/login');
    } else {
      fetchProducts();
      fetchOrders();
      fetchUsers();
    }
  }, [user, navigate]);

  const fetchProducts = async () => {
    const response = await axios.get('/api/products');
    const productsList = response.data.data || [];
    setProducts(productsList);
  };

  const fetchOrders = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const response = await axios.get('/api/orders', config);
      const ordersList = response.data.data || [];
      setOrders(ordersList);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const { data } = await axios.get('/api/users', config);
      setUsers(data);
    } catch (e) {
      toast.error('Failed to load users');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${user?.token}` } };
        await axios.delete(`/api/users/${id}`, config);
        toast.success('User deleted');
        fetchUsers();
      } catch (error: any) {
        toast.error('Error deleting user');
      }
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      const payload = {
        ...formData,
        sizes: formData.sizes.split(',').map(s => s.trim()),
        colors: formData.colors.split(',').map(s => s.trim()),
      };

      if (editMode) {
        await axios.put(`/api/products/${currentId}`, payload, config);
        toast.success('Product updated');
      } else {
        await axios.post('/api/products', payload, config);
        toast.success('Product created');
      }
      setShowForm(false);
      setEditMode(false);
      fetchProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error processing request');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${user?.token}` } };
        await axios.delete(`/api/products/${id}`, config);
        toast.success('Product deleted');
        fetchProducts();
      } catch (error: any) {
        toast.error('Error deleting product');
      }
    }
  };
  
  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };
      await axios.put(`/api/orders/${id}/status`, { orderStatus: status }, config);
      toast.success(`Order marked as ${status}`);
      fetchOrders();
      if (selectedOrder && selectedOrder._id === id) {
          setSelectedOrder({ ...selectedOrder, orderStatus: status, isDelivered: status === 'Delivered' });
      }
    } catch (error: any) {
       toast.error('Error updating order');
    }
  };

  const openEdit = (product: Product) => {
    setFormData({
      title: product.title,
      price: product.price,
      description: product.description,
      category: product.category,
      stock: product.stock,
      images: product.images || [],
      sizes: product.sizes.join(', '),
      colors: product.colors.join(', ')
    });
    setCurrentId(product._id);
    setEditMode(true);
    setShowForm(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Admin Dashboard | Aura Garments" />
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Admin Dashboard</h1>
      
      <div className="flex border-b border-gray-200 mb-8">
        <button className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'products' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-black hover:border-gray-300'}`} onClick={() => setActiveTab('products')}>Products</button>
        <button className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'orders' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-black hover:border-gray-300'}`} onClick={() => setActiveTab('orders')}>Orders</button>
        <button className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'users' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-black hover:border-gray-300'}`} onClick={() => setActiveTab('users')}>Users</button>
      </div>

      {activeTab === 'products' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <h2 className="text-xl font-medium">Manage Products</h2>
            <div className="flex gap-4 items-center">
              <input 
                type="text" 
                placeholder="Search products by title..." 
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-black w-full"
              />
              <button onClick={() => { setShowForm(!showForm); setEditMode(false); setFormData({title: '', price: 0, description: '', category: 'T-Shirts', stock: 10, images: [], sizes: '', colors: ''}); }} className="bg-black text-white px-4 py-2 rounded-md text-sm whitespace-nowrap">
                {showForm ? 'Cancel' : '+ Add Product'}
              </button>
            </div>
          </div>

          {showForm && (
            <div className="bg-gray-50 p-6 rounded-lg mb-8">
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium">Title</label><input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div><label className="block text-sm font-medium">Price</label><input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div><label className="block text-sm font-medium">Category</label><input type="text" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div><label className="block text-sm font-medium">Stock</label><input type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium">Description</label><textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Images</label>
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="w-full rounded-md border-gray-300 shadow-sm border p-2 mb-2"/>
                    <div className="flex flex-wrap gap-2">
                      {formData.images.map((img, idx) => (
                         <div key={idx} className="relative w-20 h-20 border rounded-md overflow-hidden">
                            <img src={img} alt={`Preview ${idx}`} className="object-cover w-full h-full" />
                            <button type="button" onClick={() => removeImage(idx)} className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-md w-5 h-5 flex items-center justify-center text-xs">x</button>
                         </div>
                      ))}
                    </div>
                  </div>
                  <div><label className="block text-sm font-medium">Sizes (Comma separated)</label><input type="text" value={formData.sizes} onChange={e => setFormData({...formData, sizes: e.target.value})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                  <div><label className="block text-sm font-medium">Colors (Comma separated)</label><input type="text" value={formData.colors} onChange={e => setFormData({...formData, colors: e.target.value})} className="mt-1 w-full rounded-md border-gray-300 shadow-sm border p-2"/></div>
                </div>
                <button type="submit" className="bg-black text-white px-6 py-2 rounded-md">{editMode ? 'Update' : 'Create'}</button>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products
                  .filter(product => product.title.toLowerCase().includes(productSearchQuery.toLowerCase()))
                  .map(product => (
                  <tr key={product._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product._id.substring(0,8)}...</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Rs. {product.price}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => openEdit(product)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                      <button onClick={() => handleDelete(product._id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div>
          <h2 className="text-xl font-medium mb-6">Manage Orders</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map(order => (
                  <tr key={order._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order._id.substring(0,8)}...</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.createdAt.substring(0, 10)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Rs. {order.totalPrice}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        order.orderStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.orderStatus === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                        order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {order.orderStatus || (order.isDelivered ? 'Delivered' : 'Pending')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => setSelectedOrder(order)} className="text-indigo-600 hover:text-indigo-900 mr-4">View Order</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-lg">
              <h3 className="text-lg font-medium text-gray-900">Order Details</h3>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <span className="sr-only">Close</span>
                &#x2715;
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">Shipping Information</h4>
                  <p className="text-sm text-gray-900">{selectedOrder.shippingAddress?.address || 'N/A'}</p>
                  <p className="text-sm text-gray-900">{selectedOrder.shippingAddress?.city || 'N/A'}, {selectedOrder.shippingAddress?.postalCode || 'N/A'}</p>
                  <p className="text-sm text-gray-900">{selectedOrder.shippingAddress?.country || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">Order Summary</h4>
                  <p className="text-sm text-gray-900">Payment Method: {selectedOrder.paymentMethod || 'N/A'}</p>
                  <p className="text-sm text-gray-900 font-medium mt-1">Total: Rs. {selectedOrder.totalPrice || 0}</p>
                  <div className="mt-2 flex items-center space-x-2">
                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        selectedOrder.orderStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        selectedOrder.orderStatus === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                        selectedOrder.orderStatus === 'Delivered' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                         {selectedOrder.orderStatus || (selectedOrder.isDelivered ? 'Delivered' : 'Pending')}
                     </span>
                  </div>
                </div>
              </div>

              <div className="mb-6 flex gap-2">
                 {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                   <button
                     key={status}
                     onClick={() => handleUpdateStatus(selectedOrder._id, status)}
                     disabled={selectedOrder.orderStatus === status}
                     className={`px-3 py-1.5 text-xs font-medium rounded-md border ${(selectedOrder.orderStatus || (selectedOrder.isDelivered ? 'Delivered' : 'Pending')) === status ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                   >
                     Mark as {status}
                   </button>
                 ))}
              </div>

              <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4 border-b pb-2">Order Items</h4>
              <ul className="divide-y divide-gray-200 mb-6">
                {(selectedOrder.orderItems || []).map((item: any, index: number) => (
                  <li key={index} className="py-4 flex">
                    <div className="flex-shrink-0 w-16 h-16 border border-gray-200 rounded-md overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-center object-cover"
                      />
                    </div>
                    <div className="ml-4 flex-1 flex flex-col justify-center">
                      <div className="flex justify-between text-sm font-medium text-gray-900">
                        <h3>{item.name}</h3>
                        <p className="ml-4">Rs. {item.price}</p>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Qty: {item.qty}</p>
                      {item.size && <p className="mt-1 text-sm text-gray-500">Size: {item.size}</p>}
                      {item.color && <p className="mt-1 text-sm text-gray-500">Color: {item.color}</p>}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <h2 className="text-xl font-medium mb-6">Manage Users</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Admin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u._id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.isAdmin ? 'Yes' : 'No'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!u.isAdmin && (
                        <button onClick={() => handleDeleteUser(u._id)} className="text-red-600 hover:text-red-900">Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
