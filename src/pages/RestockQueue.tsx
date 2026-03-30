import { useGetRestockQueueQuery, useUpdateProductStockMutation } from '../redux/api/apiSlice';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { AlertCircle, RefreshCcw, PackageCheck } from 'lucide-react';
import { useState } from 'react';

export default function RestockQueue() {
  const { data: queueData, isLoading, isError, refetch } = useGetRestockQueueQuery();
  const [updateStock, { isLoading: isUpdating }] = useUpdateProductStockMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStock, setNewStock] = useState<number>(0);

  if (isLoading) return <LoadingState message="Checking stock levels..." />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const queue = queueData?.data || [];

  const handleRestock = async (id: string) => {
    await updateStock({ id, stockQuantity: newStock });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-50 rounded-xl">
            <AlertCircle className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Restock Queue</h1>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Products requiring urgent attention</p>
          </div>
        </div>
      </div>

      {queue.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {queue.map((item: any) => (
            <div key={item._id} className="bg-white rounded-3xl shadow-sm p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
              <div className={`absolute top-0 right-0 px-6 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-bl-2xl shadow-sm ${
                item.priority === 'High' ? 'bg-rose-500 text-white' :
                item.priority === 'Medium' ? 'bg-amber-500 text-white' :
                'bg-yellow-500 text-white'
              }`}>
                {item.priority} Priority
              </div>

              <h3 className="text-lg font-black text-gray-900 mb-6 group-hover:text-blue-600 transition-colors">{item.name}</h3>
              
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Current Stock</p>
                    <p className={`text-3xl font-black ${item.stockQuantity === 0 ? 'text-rose-600' : 'text-gray-900'}`}>
                      {item.stockQuantity} <span className="text-gray-200">/ {item.minStockThreshold}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Alert</p>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${item.stockQuantity === 0 ? 'text-rose-500' : 'text-amber-500'}`}>
                      {item.stockQuantity === 0 ? 'Empty' : 'Critical'}
                    </span>
                  </div>
                </div>

                <div className="pt-6 border-t border-dashed border-gray-100">
                  {editingId === item._id ? (
                    <div className="flex items-center gap-3 animate-in slide-in-from-bottom-2">
                      <input 
                        type="number" 
                        min={item.minStockThreshold}
                        className="flex-1 bg-white p-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none text-sm font-black transition-all shadow-sm"
                        value={newStock}
                        onChange={e => setNewStock(Number(e.target.value))}
                        autoFocus
                      />
                      <button 
                        onClick={() => handleRestock(item._id)}
                        disabled={isUpdating}
                        className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                      >
                        {isUpdating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <PackageCheck className="w-5 h-5" />}
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => { setEditingId(item._id); setNewStock(item.minStockThreshold + 10); }}
                      className="w-full bg-blue-50 text-blue-700 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
                    >
                      Initialize Restock
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState 
          title="Stock is Optimal" 
          message="All systems clear! No products are currently below their minimum threshold." 
          Icon={PackageCheck}
        />
      )}
    </div>
  );
}
