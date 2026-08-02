import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ShoppingCart, Eye, SlidersHorizontal, Check } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../services/api';
import { Product, Category } from '../types';
import { useCart } from '../context/CartContext';
import logo from '../assets/Elven-Boutique-Logo.png';

const Home: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, getItemInCartQty } = useCart();
  const shopSectionRef = useRef<HTMLDivElement>(null);
  const [addedMap, setAddedMap] = useState<{ [key: number]: boolean }>({});
  
  const currentCategory = searchParams.get('category') || 'All';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'default';

  const [searchInput, setSearchInput] = useState(currentSearch);

  const handleAddProduct = (product: Product, e: React.MouseEvent) => {
    addToCart(product, 1, e);
    setAddedMap((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  // Fetch Categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res: any = await API.get('/categories');
      return res.data;
    },
  });

  // Fetch Products based on search parameters
  const { data: products = [], isLoading, error } = useQuery<Product[]>({
    queryKey: ['products', currentCategory, currentSearch, currentSort],
    queryFn: async () => {
      const params: any = {};
      if (currentCategory !== 'All') {
        const cat = categories.find((c) => c.name === currentCategory);
        if (cat) params.categoryId = cat.id;
      }
      if (currentSearch) {
        params.search = currentSearch;
      }
      if (currentSort !== 'default') {
        params.sort = currentSort;
      }
      const res: any = await API.get('/products', { params });
      return res.data;
    },
    enabled: categories.length > 0 || currentCategory === 'All',
  });

  // Automatic filter as user types every letter
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput(val);
    setSearchParams((prev) => {
      if (val.trim()) {
        prev.set('search', val);
      } else {
        prev.delete('search');
      }
      return prev;
    });
  };

  const handleCategorySelect = (categoryName: string) => {
    setSearchParams((prev) => {
      if (categoryName === 'All') {
        prev.delete('category');
      } else {
        prev.set('category', categoryName);
      }
      return prev;
    });
  };

  const handleExploreCollections = () => {
    handleCategorySelect('All');
    shopSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      if (val === 'default') {
        prev.delete('sort');
      } else {
        prev.set('sort', val);
      }
      return prev;
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pb-16"
    >
      {/* Hero Banner */}
      <section className="relative bg-secondary-dark py-20 px-6 sm:px-12 text-center overflow-hidden border-b border-secondary-dark/60">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mx-auto relative z-10 space-y-6 flex flex-col items-center"
        >
          <img src={logo} alt="Elven Boutique Logo" className="w-16 h-16 object-contain bg-white rounded-full p-2 shadow-soft border border-secondary-dark/60 mb-1" />
          <span className="text-xs uppercase tracking-widest text-primary font-semibold">
            ESTABLISHED 2026
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif tracking-normal text-primary-dark">
            Natural Wonder for Your Space
          </h1>
          <p className="text-md text-text-light font-light leading-relaxed max-w-2xl mx-auto">
            Experience our premium, hand-picked seasonal flowers. Elegantly arranged, sustainably sourced, and delivered directly to your doorstep.
          </p>
          <div className="pt-2">
            <button 
              onClick={handleExploreCollections}
              className="btn-primary"
            >
              Explore Collections
            </button>
          </div>
        </motion.div>
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -translate-x-12 -translate-y-12"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl translate-x-20 translate-y-20"></div>
      </section>

      {/* Main Shop Section */}
      <div ref={shopSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 scroll-mt-24">
        {/* Toolbar: Search, Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-secondary-dark">
          {/* Automatic Live Search Input */}
          <div className="relative max-w-md w-full">
            <input
              type="text"
              placeholder="Search flowers or bouquets..."
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-accent/40 bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-darkGray"
            />
            <Search className="absolute left-3.5 top-3 text-accent-dark w-4 h-4" />
          </div>

          {/* Sort Select */}
          <div className="flex items-center space-x-2.5 self-end md:self-auto">
            <SlidersHorizontal className="w-4 h-4 text-text-light" />
            <select
              value={currentSort}
              onChange={handleSortChange}
              className="text-xs py-2 pl-3 pr-8 rounded-full border border-accent/40 bg-white text-text-light focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="default">New Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Alphabetical: A-Z</option>
              <option value="name_desc">Alphabetical: Z-A</option>
            </select>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-2 py-8 overflow-x-auto select-none">
          <button
            onClick={() => handleCategorySelect('All')}
            className={`px-5 py-2 rounded-full text-xs font-medium transition-all ${
              currentCategory === 'All'
                ? 'bg-primary text-secondary'
                : 'bg-white border border-accent/20 text-text-light hover:border-primary/40'
            }`}
          >
            All Collections
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategorySelect(cat.name)}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                currentCategory === cat.name
                  ? 'bg-primary text-secondary'
                  : 'bg-white border border-accent/20 text-text-light hover:border-primary/40'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="bg-secondary-dark aspect-[4/5] rounded-2xl"></div>
                <div className="h-4 bg-secondary-dark w-2/3 rounded-full"></div>
                <div className="h-4 bg-secondary-dark w-1/3 rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-secondary-dark">
            <p className="text-danger font-medium">Failed to load flowers. Please try again later.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-secondary-dark space-y-3">
            <span className="text-2xl">🌱</span>
            <h3 className="text-lg font-medium text-primary-dark">No flowers found</h3>
            <p className="text-sm text-text-light font-light">Try adjusting your search query or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product, idx) => {
              const inCartQty = getItemInCartQty(product.id);
              const remainingStock = Math.max(0, product.stock - inCartQty);
              const isMaxInCart = remainingStock === 0;

              return (
                <motion.div 
                  key={product.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                  whileHover={{ scale: 1.02 }}
                  className="premium-card overflow-hidden flex flex-col group"
                >
                  {/* Product Image */}
                  <div className="relative aspect-[4/5] overflow-hidden bg-secondary-dark">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {remainingStock > 0 ? (
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-secondary-dark/60 shadow-sm z-10">
                        <span className="text-[10px] font-semibold text-primary-dark">
                          {remainingStock} available
                        </span>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center z-10 p-4 text-center">
                        <span className="bg-primary text-secondary text-xs uppercase tracking-wider font-semibold px-3.5 py-1.5 rounded-full shadow-sm">
                          {product.stock === 0 ? 'Out of Stock' : 'Max in Cart'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] tracking-wider uppercase font-semibold text-accent-dark">
                          {product.category?.name}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          remainingStock > 0
                            ? 'bg-naturalGreen/10 text-naturalGreen border border-naturalGreen/20'
                            : 'bg-danger/10 text-danger border border-danger/20'
                        }`}>
                          {remainingStock > 0 ? `${remainingStock} left` : '0 left'}
                        </span>
                      </div>
                      <h3 className="text-sm font-medium text-primary-dark line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-primary font-semibold">
                        ₱{product.price.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={`/products/${product.id}`}
                        className="flex-1 py-2 text-xs font-semibold text-center border border-accent/30 rounded-full hover:border-primary hover:text-primary transition-all flex items-center justify-center space-x-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Link>
                      <button
                        onClick={(e) => handleAddProduct(product, e)}
                        disabled={isMaxInCart}
                        className={`flex-1 text-xs font-semibold py-2 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1 ${
                          addedMap[product.id]
                            ? 'bg-naturalGreen text-white scale-105'
                            : isMaxInCart
                            ? 'bg-secondary-dark text-text-light border border-accent/20'
                            : 'bg-primary hover:bg-primary-light text-secondary'
                        }`}
                      >
                        {addedMap[product.id] ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added!</span>
                          </>
                        ) : isMaxInCart ? (
                          <span>Max in Cart</span>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Home;
