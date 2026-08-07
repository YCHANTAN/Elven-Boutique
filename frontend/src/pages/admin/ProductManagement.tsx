import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Edit2, Trash2, X, Search, SlidersHorizontal, Image } from 'lucide-react';
import API from '../../services/api';
import { Product, Category, ProductStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import BackButton from '../../components/ui/BackButton';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  image: z.string().url('Image must be a valid URL'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  stock: z.coerce.number().int().nonnegative('Stock must be at least 0'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK']),
  categoryId: z.coerce.number().int('Category ID must be an integer'),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { success, error, confirmModal } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Filtering & Search
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('All');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['adminCategoriesList'],
    queryFn: async () => {
      const res: any = await API.get('/categories');
      return res.data;
    },
  });

  // Fetch Products
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['adminProducts', search, categoryId],
    queryFn: async () => {
      const params: any = { isAdmin: 'true' };
      if (search) params.search = search;
      if (categoryId !== 'All') {
        const cat = categories.find((c) => c.name === categoryId);
        if (cat) params.categoryId = cat.id;
      }
      const res: any = await API.get('/products', { params });
      return res.data;
    },
    enabled: categories.length > 0 || categoryId === 'All',
  });

  const openAddModal = () => {
    setEditingProduct(null);
    reset({
      name: '',
      image: '',
      description: '',
      price: 0,
      stock: 10,
      status: 'ACTIVE',
      categoryId: categories[0]?.id || 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setValue('name', prod.name);
    setValue('image', prod.image);
    setValue('description', prod.description);
    setValue('price', prod.price);
    setValue('stock', prod.stock);
    setValue('status', prod.status);
    setValue('categoryId', prod.categoryId);
    setIsModalOpen(true);
  };

  // Add/Edit Mutation
  const saveMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      if (editingProduct) {
        return API.put(`/products/${editingProduct.id}`, values);
      } else {
        return API.post('/products', values);
      }
    },
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      setIsModalOpen(false);
      reset();
      if (editingProduct) {
        success('Product Updated', `"${res.data.name}" has been updated.`);
      } else {
        success('Product Created', `"${res.data.name}" added to inventory.`);
      }
    },
    onError: (err: any) => {
      error('Save Failed', err.message || 'Failed to save product');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return API.delete(`/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      success('Product Deleted', 'Product has been removed from active inventory.');
    },
    onError: (err: any) => {
      error('Delete Failed', err.message || 'Failed to delete product');
    },
  });

  const handleDelete = (prod: Product) => {
    confirmModal({
      title: `Delete Flower "${prod.name}"?`,
      description: `Are you sure you want to remove this arrangement? It will be soft-deleted from active store inventory.`,
      confirmText: 'Delete Flower',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'trash',
      onConfirm: () => deleteMutation.mutate(prod.id),
    });
  };

  const onSubmit = (values: ProductFormValues) => {
    saveMutation.mutate(values);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-secondary-dark">
        <div className="flex items-center space-x-3">
          <BackButton to="/admin" label="Back to Dashboard" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-light font-sans">Store Inventory</span>
            <h1 className="text-xl font-serif text-primary-dark">Products</h1>
          </div>
        </div>
        <button onClick={openAddModal} className="btn-primary flex flex-row items-center justify-center space-x-1.5 whitespace-nowrap text-xs">
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add Flower</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-4 shadow-soft">
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            placeholder="Search flowers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-accent/30 bg-warmWhite focus:outline-none focus:ring-1 focus:ring-primary text-darkGray shadow-xs"
          />
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-accent-dark" />
        </div>

        <div className="flex items-center space-x-2.5 self-end sm:self-auto w-full sm:w-auto justify-end">
          <SlidersHorizontal className="w-3.5 h-3.5 text-text-light shrink-0" />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="text-xs py-2 pl-3 pr-8 rounded-full border border-accent/30 bg-white text-text-light focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs text-text-light">Loading flowers...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-secondary-dark font-light text-text-light">
          No products found.
        </div>
      ) : (
        <div className="bg-white border border-secondary-dark rounded-2xl shadow-soft overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary-dark/40 text-xs uppercase font-bold text-accent-dark border-b border-secondary-dark tracking-wider">
                <th className="px-4 sm:px-5 py-4 w-16">Image</th>
                <th className="px-4 sm:px-5 py-4">Name</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Category</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Price</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Stock</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Status</th>
                <th className="px-4 sm:px-5 py-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-dark/60 text-sm">
              {products.map((prod, idx) => (
                <tr key={prod.id} className={`transition-colors hover:bg-secondary-dark/25 ${idx % 2 === 0 ? 'bg-white' : 'bg-secondary-dark/15'}`}>
                  <td className="px-4 sm:px-5 py-3.5">
                    <div className="w-10 h-12 bg-secondary-dark border rounded-xl overflow-hidden shadow-sm">
                      <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                    </div>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5">
                    <div className="font-semibold text-primary-dark leading-tight">{prod.name}</div>
                    <span className="text-xs text-text-light font-light max-w-xs block truncate mt-0.5">
                      {prod.description}
                    </span>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 text-text-light font-medium whitespace-nowrap">{prod.category?.name || '—'}</td>
                  <td className="px-4 sm:px-5 py-3.5 font-semibold text-primary-dark whitespace-nowrap">₱{prod.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 sm:px-5 py-3.5 font-semibold text-text-light whitespace-nowrap">
                    <span className="inline-block px-2.5 py-0.5 bg-secondary-dark/60 rounded-full text-xs font-semibold">
                      {prod.stock} left
                    </span>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wider ${
                      prod.status === 'ACTIVE'
                        ? 'bg-naturalGreen/15 text-naturalGreen border border-naturalGreen/30'
                        : prod.status === 'OUT_OF_STOCK'
                        ? 'bg-accent/20 text-accent-dark border border-accent/30'
                        : 'bg-text-light/10 text-text-light border border-text-light/20'
                    }`}>
                      {prod.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="text-primary hover:text-primary-light flex flex-row items-center space-x-1 px-3 py-1.5 rounded-xl bg-secondary-dark/40 hover:bg-secondary-dark/80 text-xs font-semibold transition-all shadow-sm"
                        title="Edit Product"
                      >
                        <Edit2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(prod)}
                        className="text-mutedRed hover:text-danger flex flex-row items-center space-x-1 px-3 py-1.5 rounded-xl bg-mutedRed/10 hover:bg-mutedRed/20 text-xs font-semibold transition-all shadow-sm"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-primary-dark/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 animate-fade">
          <div className="bg-white border border-secondary-dark rounded-2xl shadow-premium max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-secondary-dark">
              <h2 className="text-md font-medium text-primary-dark">
                {editingProduct ? 'Edit Flower Arrangement' : 'Create Flower Arrangement'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-text-light hover:text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Product Name */}
                <div>
                  <label className="form-label">Arrangement Name</label>
                  <input
                    type="text"
                    {...register('name')}
                    className="form-input text-xs"
                    placeholder="Crimson Romance Bouquet"
                  />
                  {errors.name && <p className="text-xs text-danger mt-1 font-semibold">{errors.name.message}</p>}
                </div>

                {/* Category Selector */}
                <div>
                  <label className="form-label">Category</label>
                  <select {...register('categoryId')} className="form-input text-xs">
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="text-xs text-danger mt-1 font-semibold">{errors.categoryId.message}</p>
                  )}
                </div>

                {/* Price */}
                <div>
                  <label className="form-label">Price (₱)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('price')}
                    className="form-input text-xs"
                    placeholder="2499.00"
                  />
                  {errors.price && <p className="text-xs text-danger mt-1 font-semibold">{errors.price.message}</p>}
                </div>

                {/* Stock */}
                <div>
                  <label className="form-label">Stock Level</label>
                  <input
                    type="number"
                    {...register('stock')}
                    className="form-input text-xs"
                    placeholder="15"
                  />
                  {errors.stock && <p className="text-xs text-danger mt-1 font-semibold">{errors.stock.message}</p>}
                </div>

                {/* Image URL */}
                <div className="sm:col-span-2">
                  <label className="form-label">Arrangement Image URL</label>
                  <div className="relative">
                    <input
                      type="text"
                      {...register('image')}
                      className="form-input text-xs pl-9"
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                    <Image className="absolute left-3.5 top-3.5 w-4 h-4 text-accent-dark" />
                  </div>
                  {errors.image && <p className="text-xs text-danger mt-1 font-semibold">{errors.image.message}</p>}
                </div>

                {/* Status Selector */}
                <div className="sm:col-span-2">
                  <label className="form-label">Product Status</label>
                  <select {...register('status')} className="form-input text-xs">
                    <option value="ACTIVE">Active (Visible in Store)</option>
                    <option value="INACTIVE">Inactive (Hidden in Store)</option>
                    <option value="OUT_OF_STOCK">Out of Stock (Visible, but un-orderable)</option>
                  </select>
                  {errors.status && <p className="text-xs text-danger mt-1 font-semibold">{errors.status.message}</p>}
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="form-label">Description</label>
                  <textarea
                    rows={4}
                    {...register('description')}
                    className="form-input text-xs resize-none"
                    placeholder="Provide a botanical description of this bouquet..."
                  />
                  {errors.description && (
                    <p className="text-xs text-danger mt-1 font-semibold">{errors.description.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-secondary-dark">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary rounded-full py-2 px-5 text-xs flex flex-row items-center justify-center space-x-1 whitespace-nowrap"
                >
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="btn-primary rounded-full py-2 px-6 text-xs flex flex-row items-center justify-center space-x-1.5 whitespace-nowrap"
                >
                  <span>{saveMutation.isPending ? 'Saving...' : 'Save Flower'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
