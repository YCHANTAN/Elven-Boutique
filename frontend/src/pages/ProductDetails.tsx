import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart, ArrowLeft, Heart, Eye, Check } from 'lucide-react';
import API from '../services/api';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, getItemInCartQty } = useCart();
  const { showSnackbar } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Fetch product by ID
  const { data, isLoading, error } = useQuery<{ product: Product; related: Product[] }>({
    queryKey: ['product', id],
    queryFn: async () => {
      const res: any = await API.get(`/products/${id}`);
      return res.data;
    },
    onSuccess: () => {
      setQuantity(1); // Reset qty on load
    },
  } as any);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-text-light font-medium">Gathering floral details...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-danger font-medium">Flower details could not be found.</p>
        <Link to="/" className="btn-secondary mt-6 flex items-center justify-center max-w-xs mx-auto">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const { product, related } = data;
  const inCartQty = getItemInCartQty(product.id);
  const remainingStock = Math.max(0, product.stock - inCartQty);
  const isMaxInCart = remainingStock === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    addToCart(product, quantity, e);
    showSnackbar(
      `Added ${quantity} × "${product.name}" to bouquet cart`,
      'View Cart',
      () => navigate('/cart')
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back button */}
      <Link to="/" className="inline-flex items-center text-xs font-semibold text-text-light hover:text-primary mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-start">
        {/* Product Image */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary-dark border border-secondary-dark/60 shadow-soft">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {(product.stock === 0 || isMaxInCart) && (
            <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center text-center p-4">
              <span className="bg-primary text-secondary text-xs uppercase tracking-wider font-semibold px-4 py-1.5 rounded-full shadow-sm">
                {product.stock === 0 ? 'Out of Stock' : 'Max in Cart'}
              </span>
            </div>
          )}
        </div>

        {/* Product Specs */}
        <div className="flex flex-col justify-center space-y-5 sm:space-y-6">
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest font-semibold text-accent-dark">
              {product.category?.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif text-primary-dark">
              {product.name}
            </h1>
            <p className="text-xl sm:text-2xl font-medium text-primary">
              ₱{product.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <p className="text-sm text-text-light font-light leading-relaxed">
            {product.description}
          </p>

          <div className="border-t border-secondary-dark/80 pt-6 space-y-4">
            {/* Stock Availability */}
            <div className="flex items-center space-x-2 text-xs font-semibold text-text-light">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${remainingStock > 0 ? 'bg-naturalGreen' : 'bg-mutedRed'}`}></span>
              <span>
                {remainingStock > 0
                  ? `In Stock (${remainingStock} available)`
                  : product.stock === 0
                  ? 'Currently Out of Stock'
                  : 'Max Stock Already in Cart'}
              </span>
            </div>

            {remainingStock > 0 ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                {/* Quantity Selector */}
                <div className="flex items-center justify-between sm:justify-center border border-accent/40 rounded-full bg-white px-3 py-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-text-light hover:text-primary font-medium text-base"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-primary-dark">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(remainingStock, q + 1))}
                    className="w-8 h-8 flex items-center justify-center text-text-light hover:text-primary font-medium text-base"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Add To Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={isMaxInCart}
                  className={`btn-primary flex flex-row items-center justify-center space-x-2 flex-grow py-3 whitespace-nowrap transition-all text-xs sm:text-sm ${
                    added ? 'bg-naturalGreen text-white' : ''
                  }`}
                >
                  {added ? <Check className="w-4 h-4 shrink-0" /> : <ShoppingCart className="w-4 h-4 shrink-0" />}
                  <span>{added ? 'Added to Cart!' : 'Add to Shopping Cart'}</span>
                </button>
              </div>
            ) : (
              <button
                disabled
                className="btn-secondary w-full opacity-60 cursor-not-allowed text-xs font-semibold py-3"
              >
                {product.stock === 0 ? 'Out of Stock' : 'Maximum Available Quantity Added to Cart'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-secondary-dark pt-16">
          <h2 className="text-xl font-serif text-primary-dark mb-8">Related Floral Art</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
            {related.map((item) => (
              <div key={item.id} className="premium-card overflow-hidden flex flex-col group">
                <div className="relative aspect-[4/5] overflow-hidden bg-secondary-dark">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-350"
                  />
                </div>
                <div className="p-3 sm:p-4 flex-grow flex flex-col justify-between space-y-2 sm:space-y-3">
                  <div>
                    <h3 className="text-xs font-semibold text-primary-dark line-clamp-1">{item.name}</h3>
                    <p className="text-xs text-primary font-semibold mt-1">₱{item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <Link
                    to={`/products/${item.id}`}
                    className="w-full text-center py-1.5 sm:py-2 text-[10px] font-bold border border-accent/20 rounded-full hover:border-primary hover:text-primary transition-all flex items-center justify-center"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
