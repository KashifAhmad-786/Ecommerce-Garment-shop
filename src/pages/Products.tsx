import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';
import { Product } from '../types';
import { Filter } from 'lucide-react';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const categoryFilter = searchParams.get('category');
  
  const categories = ['All', 'T-Shirts', 'Jackets', 'Pants', 'Hoodies', 'Shoes', 'Accessories'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/products');
        const allProducts = response.data.data || [];
        
        let filteredData = allProducts;
        if (categoryFilter && categoryFilter !== 'All') {
          filteredData = allProducts.filter((p: Product) => p.category === categoryFilter);
        }
        
        setProducts(filteredData);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchProducts();
  }, [categoryFilter]);

  const handleCategoryClick = (cat: string) => {
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO 
        title={categoryFilter ? `${categoryFilter} | Aura Garments` : "All Products | Aura Garments"} 
        description={`Explore our collection of ${categoryFilter ? categoryFilter.toLowerCase() : 'premium clothing and accessories'}.`}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {categoryFilter && categoryFilter !== 'All' ? categoryFilter : 'All Products'}
          </h1>
          <p className="mt-2 text-sm text-gray-500">Showing {products.length} results</p>
        </div>
        
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden mt-4 inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium"
        >
          <Filter className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className={`md:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="space-y-8 sticky top-24">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4 tracking-wider uppercase">Category</h3>
              <div className="space-y-3">
                {categories.map((category) => (
                  <div key={category} className="flex items-center">
                    <button
                      onClick={() => handleCategoryClick(category)}
                      className={`text-sm ${
                        (categoryFilter === category || (!categoryFilter && category === 'All'))
                          ? 'font-bold text-black'
                          : 'text-gray-500 hover:text-black'
                      }`}
                    >
                      {category}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                 <div key={i} className="animate-pulse flex flex-col gap-4">
                    <div className="w-full aspect-[4/5] bg-gray-200 rounded-lg"></div>
                    <div className="h-4 bg-gray-200 w-3/4 rounded"></div>
                    <div className="h-4 bg-gray-200 w-1/4 rounded"></div>
                 </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <h3 className="text-lg font-medium text-gray-900">No products found</h3>
              <p className="mt-2 text-sm text-gray-500">Try adjusting your category filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
