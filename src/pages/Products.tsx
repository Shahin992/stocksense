import { useState } from 'react';
import { 
  useGetProductsQuery, 
  useCreateProductMutation, 
  useGetCategoriesQuery, 
  useCreateCategoryMutation,
  useUpdateProductMutation,
  useDeleteProductMutation
} from '../redux/api/apiSlice';
import { Plus, Package, Trash2, Edit3 } from 'lucide-react';
import Modal from '../components/common/Modal';
import WarningModal from '../components/common/WarningModal';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

export default function Products() {
  const { data: productsData, isLoading, isError, refetch } = useGetProductsQuery();
  const { data: categoriesData } = useGetCategoriesQuery();
  const [createProduct] = useCreateProductMutation();
  const [createCategory] = useCreateCategoryMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeletingModal, setIsDeletingModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [minStockThreshold, setMinStockThreshold] = useState('5');

  if (isLoading) return <LoadingState message="Preparing your records..." />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const products = productsData?.data || [];
  const categories = categoriesData?.data || [];

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await createProduct({
      name,
      category,
      price: Number(price),
      stockQuantity: Number(stockQuantity),
      minStockThreshold: Number(minStockThreshold),
    });
    setIsAdding(false);
    resetForm();
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    await updateProduct({
      id: selectedProduct._id,
      data: {
        name,
        category,
        price: Number(price),
        stockQuantity: Number(stockQuantity),
        minStockThreshold: Number(minStockThreshold),
      }
    });
    setIsEditing(false);
    resetForm();
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    await deleteProduct(selectedProduct._id);
    setIsDeletingModal(false);
    setSelectedProduct(null);
  };

  const handleAddCat = async () => {
    if (!newCatName) return;
    await createCategory({ name: newCatName });
    setNewCatName('');
    setIsAddingCategory(false);
  };

  const openEdit = (product: any) => {
    setSelectedProduct(product);
    setName(product.name);
    setCategory(product.category?._id || '');
    setPrice(product.price.toString());
    setStockQuantity(product.stockQuantity.toString());
    setMinStockThreshold(product.minStockThreshold.toString());
    setIsEditing(true);
  };

  const openDelete = (product: any) => {
    setSelectedProduct(product);
    setIsDeletingModal(true);
  };

  const resetForm = () => {
    setName('');
    setCategory('');
    setPrice('');
    setStockQuantity('');
    setMinStockThreshold('5');
    setSelectedProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-xl">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Inventory</h1>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Manage products and stock</p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={() => setIsAddingCategory(true)}
            className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-all font-bold text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Category</span>
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-bold text-sm shadow-lg shadow-blue-100"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-50">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Product Info</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Pricing</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Stock Level</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-xs font-black text-gray-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {products.map((product: any) => (
                <tr key={product._id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{product.name}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-tighter">
                      {product.category?.name || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm font-black text-gray-900">${product.price.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className={`text-sm font-black ${product.stockQuantity <= product.minStockThreshold ? 'text-amber-600' : 'text-gray-900'}`}>
                      {product.stockQuantity} <span className="text-gray-300 font-medium">/ threshold {product.minStockThreshold}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-[10px] leading-5 font-black uppercase rounded-lg tracking-wider ${
                      product.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-3 transition-opacity">
                      <button onClick={() => openEdit(product)} className="p-2.5 text-blue-600 bg-blue-50/50 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => openDelete(product)} className="p-2.5 text-rose-600 bg-rose-50/50 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState 
          title="No Products Found" 
          message="Your inventory catalog is currently empty. Start by adding your professional product line." 
          Icon={Package}
          action={
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95"
            >
              Add First Product
            </button>
          }
        />
      )}

      {/* Add/Edit Product Modal */}
      <Modal 
        isOpen={isAdding || isEditing} 
        onClose={() => { setIsAdding(false); setIsEditing(false); resetForm(); }} 
        title={isEditing ? 'Modify Product Record' : 'New Product Intelligence'}
      >
        <form onSubmit={isEditing ? handleEditProduct : handleAddProduct} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full">
              <label className="block text-sm font-bold text-gray-700 mb-2">Product Name</label>
              <input className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
              <select className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900" required value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">Select Category</option>
                {categories.map((cat: any) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Unit Price ($)</label>
              <input type="number" step="0.01" className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" required value={price} onChange={e => setPrice(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Current Stock</label>
              <input type="number" className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" required value={stockQuantity} onChange={e => setStockQuantity(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Low Stock Threshold</label>
              <input type="number" className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" required value={minStockThreshold} onChange={e => setMinStockThreshold(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg active:scale-95">
            {isEditing ? 'Save Changes' : 'Register Product'}
          </button>
        </form>
      </Modal>

      {/* Delete/Warning Modal */}
      <WarningModal 
        isOpen={isDeletingModal}
        onClose={() => { setIsDeletingModal(false); setSelectedProduct(null); }}
        onConfirm={handleDeleteProduct}
        title="Permanent Removal"
        message={`Are you sure you want to remove "${selectedProduct?.name}" from your system? This action is permanent and cannot be undone.`}
        type="danger"
        confirmText="Permanently Delete"
        isLoading={isDeleting}
      />

      {/* Add Category Modal */}
      <Modal isOpen={isAddingCategory} onClose={() => setIsAddingCategory(false)} title="New Product Category">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Category Label</label>
            <input className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" placeholder="e.g. Premium Electronics" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
          </div>
          <button onClick={handleAddCat} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg active:scale-95" disabled={!newCatName}>
            Create Category
          </button>
        </div>
      </Modal>
    </div>
  );
}
