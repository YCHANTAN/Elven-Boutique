import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ShoppingCart, Eye, SlidersHorizontal, Check } from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../services/api';
import { Product, Category } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import logo from '../assets/Elven-Boutique-Logo.png';

const Home: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart, getItemInCartQty } = useCart();
  const { showSnackbar } = useToast();
  const shopSectionRef = useRef<HTMLDivElement>(null);
  const [addedMap, setAddedMap] = useState<{ [key: number]: boolean }>({});
  
  const currentCategory = searchParams.get('category') || 'All';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'default';

  const [searchInput, setSearchInput] = useState(currentSearch);

  const handleAddProduct = (product: Product, e: React.MouseEvent) => {
    addToCart(product, 1, e);
    showSnackbar(`Added "${product.name}" to bouquet cart`, 'View Cart', () => navigate('/cart'));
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
      <section className="relative bg-secondary-dark/60 py-14 sm:py-20 md:py-24 px-4 sm:px-8 text-center overflow-hidden border-b border-secondary-dark/60">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mx-auto relative z-10 space-y-4 sm:space-y-6 flex flex-col items-center"
        >
          <img src={logo} alt="Elven Boutique Logo" className="w-12 h-12 sm:w-14 sm:h-14 object-contain bg-white rounded-full p-2 shadow-xs border border-secondary-dark/60 mb-1" />
          
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-primary font-medium">
            FINE FLOWER SHOP & FLORAL STUDIO
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-normal text-primary-dark leading-tight">
            Artisanal Fresh Flowers & Bouquets
          </h1>

          <p className="text-sm sm:text-base text-text-light font-light leading-relaxed max-w-xl mx-auto px-2">
            Seasonal cut flowers, handcrafted arrangements, and organic plants — thoughtfully curated and delivered fresh to your door.
          </p>

          <div className="pt-2">
            <button 
              onClick={handleExploreCollections}
              className="btn-primary py-3 px-8 text-xs sm:text-sm tracking-wider"
            >
              Explore Collections
            </button>
          </div>
        </motion.div>
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl translate-x-20 translate-y-20"></div>
      </section>

      {/* Main Shop Section */}
      <div ref={shopSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-12 scroll-mt-24">
        {/* Toolbar: Search, Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pb-6 sm:pb-8 border-b border-secondary-dark">
          {/* Automatic Live Search Input */}
          <div className="relative max-w-md w-full">
            <input
              type="text"
              placeholder="Search flowers or bouquets..."
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-full border border-accent/40 bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-darkGray shadow-xs"
            />
            <Search className="absolute left-3.5 top-3 text-accent-dark w-4 h-4" />
          </div>

          {/* Sort Select */}
          <div className="flex items-center space-x-2.5 self-end sm:self-auto w-full sm:w-auto justify-end">
            <SlidersHorizontal className="w-4 h-4 text-text-light shrink-0" />
            <select
              value={currentSort}
              onChange={handleSortChange}
              className="text-xs py-2 pl-3 pr-8 rounded-full border border-accent/40 bg-white text-text-light focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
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
        <div className="flex flex-nowrap sm:flex-wrap gap-2 py-6 sm:py-8 overflow-x-auto select-none no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => handleCategorySelect('All')}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              currentCategory === 'All'
                ? 'bg-primary text-secondary shadow-sm'
                : 'bg-white border border-accent/20 text-text-light hover:border-primary/40'
            }`}
          >
            All Collections
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategorySelect(cat.name)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                currentCategory === cat.name
                  ? 'bg-primary text-secondary shadow-sm'
                  : 'bg-white border border-accent/20 text-text-light hover:border-primary/40'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-3 p-3 sm:p-4 bg-white rounded-2xl border border-secondary-dark">
                <div className="bg-secondary-dark aspect-[4/5] rounded-xl"></div>
                <div className="h-3.5 bg-secondary-dark w-2/3 rounded-full"></div>
                <div className="h-3.5 bg-secondary-dark w-1/3 rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-secondary-dark">
            <p className="text-danger font-medium text-sm">Failed to load flowers. Please try again later.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-white rounded-2xl border border-secondary-dark space-y-3 px-4">
            <span className="text-3xl">🌱</span>
            <h3 className="text-base sm:text-lg font-medium text-primary-dark">No flowers found</h3>
            <p className="text-xs sm:text-sm text-text-light font-light max-w-sm mx-auto">Try adjusting your search query or collection filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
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
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-primary-dark/95 text-secondary backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-md z-10 flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-naturalGreen animate-pulse"></span>
                        <span className="text-[9px] sm:text-[10px] font-bold tracking-wide">
                          {remainingStock} left
                        </span>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-primary-dark/40 backdrop-blur-[2px] flex items-center justify-center z-10 p-2 sm:p-4 text-center">
                        <span className="bg-danger text-white text-[9px] sm:text-xs uppercase tracking-wider font-semibold px-3 py-1.5 rounded-full shadow-md border border-white/20">
                          {product.stock === 0 ? 'Out of Stock' : 'Max in Cart'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="p-3 sm:p-5 flex-grow flex flex-col justify-between space-y-3 sm:space-y-4">
                    <div className="space-y-1 sm:space-y-1.5">
                      <span className="text-[9px] sm:text-[10px] tracking-wider uppercase font-semibold text-accent-dark truncate block">
                        {product.category?.name}
                      </span>
                      <h3 className="text-xs sm:text-sm font-medium text-primary-dark line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-primary font-semibold">
                        ₱{product.price.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="flex gap-1.5 sm:gap-2 pt-1">
                      <Link
                        to={`/products/${product.id}`}
                        className="flex-1 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-center border border-accent/30 rounded-full hover:border-primary hover:text-primary transition-all flex items-center justify-center space-x-1 min-h-[32px] sm:min-h-[38px] px-1"
                      >
                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span>Details</span>
                      </Link>
                      <button
                        onClick={(e) => handleAddProduct(product, e)}
                        disabled={isMaxInCart}
                        className={`flex-1 text-[10px] sm:text-xs font-semibold py-1.5 sm:py-2 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1 min-h-[32px] sm:min-h-[38px] px-1 ${
                          addedMap[product.id]
                            ? 'bg-naturalGreen text-white scale-105'
                            : isMaxInCart
                            ? 'bg-secondary-dark text-text-light border border-accent/20'
                            : 'bg-primary hover:bg-primary-light text-secondary'
                        }`}
                      >
                        {addedMap[product.id] ? (
                          <>
                            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                            <span className="truncate">Added!</span>
                          </>
                        ) : isMaxInCart ? (
                          <span className="truncate">Max</span>
                        ) : (
                          <>
                            <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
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
