import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';
import API from '../../services/api';
import { Category } from '../../types';

const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const CategoryManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
  });

  // Fetch Categories
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['adminCategories'],
    queryFn: async () => {
      const res: any = await API.get('/categories');
      return res.data;
    },
  });

  const openAddModal = () => {
    setEditingCategory(null);
    reset({ name: '', description: '' });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setValue('name', cat.name);
    setValue('description', cat.description || '');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  // Add/Edit Mutation
  const saveMutation = useMutation({
    mutationFn: async (values: CategoryFormValues) => {
      if (editingCategory) {
        return API.put(`/categories/${editingCategory.id}`, values);
      } else {
        return API.post('/categories', values);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setIsModalOpen(false);
      reset();
    },
    onError: (error: any) => {
      setErrorMsg(error.message || 'Failed to save category');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return API.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setErrorMsg(null);
    },
    onError: (error: any) => {
      setErrorMsg(error.message || 'Failed to delete category');
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (values: CategoryFormValues) => {
    saveMutation.mutate(values);
  };

  return (
    <div className="space-y-8 p-1 sm:p-2">
      <div className="flex justify-between items-center pb-5 border-b border-secondary-dark">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-light">Store Configuration</span>
          <h1 className="text-2xl font-serif text-primary-dark mt-1">Categories</h1>
        </div>
        <button onClick={openAddModal} className="btn-primary flex flex-row items-center justify-center space-x-1.5 whitespace-nowrap text-xs py-3 px-6">
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Warning banner */}
      {errorMsg && (
        <div className="bg-danger/10 border border-danger/20 text-danger p-5 rounded-2xl flex items-start space-x-4">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs font-medium leading-relaxed flex-grow">
            <span className="font-semibold block mb-0.5">Operation Warning</span>
            {errorMsg}
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-text-light hover:text-danger p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Categories Table */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-text-light font-medium">Loading categories...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-16 px-8 bg-white rounded-2xl border border-secondary-dark font-light text-text-light">
          No categories found. Click 'Add Category' to create your first flower collection.
        </div>
      ) : (
        <div className="bg-white border border-secondary-dark rounded-2xl shadow-soft overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-secondary-dark/40 text-xs uppercase font-bold text-accent-dark border-b border-secondary-dark tracking-wider">
                <th className="px-8 py-6 w-1/4 min-w-[180px] whitespace-nowrap">Name</th>
                <th className="px-8 py-6 w-1/2 min-w-[300px] whitespace-nowrap">Description</th>
                <th className="px-8 py-6 text-center w-1/8 min-w-[150px] whitespace-nowrap">Active Products</th>
                <th className="px-8 py-6 text-right w-1/8 min-w-[160px] whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-dark/60 text-sm">
              {categories.map((cat, idx) => (
                <tr key={cat.id} className={`transition-colors hover:bg-secondary-dark/25 ${idx % 2 === 0 ? 'bg-white' : 'bg-secondary-dark/15'}`}>
                  <td className="px-8 py-6 font-semibold text-primary-dark whitespace-nowrap">{cat.name}</td>
                  <td className="px-8 py-6 text-text-light font-light leading-relaxed">
                    {cat.description || '—'}
                  </td>
                  <td className="px-8 py-6 text-center font-semibold text-text-light whitespace-nowrap">
                    <span className="inline-block px-3 py-1 bg-secondary-dark/60 rounded-full text-xs font-semibold">
                      {cat._count?.products || 0} products
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end space-x-3">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="text-primary hover:text-primary-light flex flex-row items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-secondary-dark/40 hover:bg-secondary-dark/80 text-xs font-semibold transition-all shadow-sm"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="text-mutedRed hover:text-danger flex flex-row items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-mutedRed/10 hover:bg-mutedRed/20 text-xs font-semibold transition-all shadow-sm"
                        title="Delete Category"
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-primary-dark/40 backdrop-blur-[2px] flex items-center justify-center p-6 z-50 animate-fade">
          <div className="bg-white border border-secondary-dark rounded-2xl shadow-premium max-w-lg w-full p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-secondary-dark">
              <h2 className="text-lg font-medium text-primary-dark">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-text-light hover:text-primary p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Category Name */}
              <div>
                <label className="form-label mb-2">Category Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className="form-input"
                  placeholder="e.g. Autumn Collections"
                />
                {errors.name && <p className="text-xs text-danger mt-1.5 font-semibold">{errors.name.message}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="form-label mb-2">Description (Optional)</label>
                <textarea
                  rows={3}
                  {...register('description')}
                  className="form-input resize-none"
                  placeholder="Describe this flower collection..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-5 border-t border-secondary-dark">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary rounded-full py-2.5 px-6 text-xs flex flex-row items-center justify-center space-x-1 whitespace-nowrap"
                >
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="btn-primary rounded-full py-2.5 px-7 text-xs flex flex-row items-center justify-center space-x-1.5 whitespace-nowrap"
                >
                  <span>{saveMutation.isPending ? 'Saving...' : 'Save Collection'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;
