import { useState } from 'react';
import { useGetOrdersQuery, useCreateOrderMutation, useGetProductsQuery, useUpdateOrderStatusMutation } from '../redux/api/apiSlice';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import WarningModal from '../components/common/WarningModal';
import { ShoppingBag, Plus, ClipboardList } from 'lucide-react';

export default function Orders() {
  const { data: ordersData, isLoading, isError, refetch } = useGetOrdersQuery();
  const { data: productsData } = useGetProductsQuery();
  const [createOrder] = useCreateOrderMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateOrderStatusMutation();

  const [isAdding, setIsAdding] = useState(false);
  const [isStatusWarningOpen, setIsStatusWarningOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [pendingStatus, setPendingStatus] = useState<string>('');
  
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState<{product: string, quantity: number}[]>([{ product: '', quantity: 1 }]);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  if (isLoading) return <LoadingState message="Preparing your orders..." />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const orders = ordersData?.data || [];
  const products = productsData?.data || [];
  const activeProducts = products.filter((p: any) => p.status === 'Active' && p.stockQuantity > 0);

  const filteredOrders = statusFilter === 'All' 
    ? orders 
    : orders.filter((o: any) => o.status === statusFilter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (!customerName) return;
      const validItems = items.filter(i => i.product && i.quantity > 0);
      if (validItems.length === 0) return alert('Add at least one product');
      
      const res: any = await createOrder({ customerName, items: validItems });
      if (res.error) {
        setErrorMsg(res.error?.data?.message || 'Error occurred');
        return;
      }
      setIsAdding(false);
      setCustomerName('');
      setItems([{ product: '', quantity: 1 }]);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const openStatusWarning = (order: any, newStatus: string) => {
    // Only warn for high-stakes transitions
    if (newStatus === 'Cancelled' || newStatus === 'Delivered') {
      setSelectedOrder(order);
      setPendingStatus(newStatus);
      setIsStatusWarningOpen(true);
    } else {
      updateStatus({ id: order._id, status: newStatus });
    }
  };

  const confirmStatusUpdate = async () => {
    if (!selectedOrder || !pendingStatus) return;
    await updateStatus({ id: selectedOrder._id, status: pendingStatus });
    setIsStatusWarningOpen(false);
    setSelectedOrder(null);
    setPendingStatus('');
  };

  const addItem = () => setItems([...items, { product: '', quantity: 1 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-50 rounded-xl">
            <ClipboardList className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Order Management</h1>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Track and fulfill customer requests</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            className="bg-white px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-4 focus:ring-purple-50 focus:border-purple-300 transition-all flex-1 md:w-32 shadow-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 font-bold text-sm shadow-lg shadow-blue-100 transition-all active:scale-95 whitespace-nowrap flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Order</span>
          </button>
        </div>
      </div>

      <Modal 
        isOpen={isAdding} 
        onClose={() => setIsAdding(false)} 
        title="Create New Order"
      >
        <div className="space-y-6">
          {errorMsg && <div className="text-red-500 bg-red-50 p-3 rounded-lg text-sm font-medium border-l-4 border-red-500 animate-in fade-in slide-in-from-top-1">{errorMsg}</div>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Customer Full Name</label>
              <input 
                className="w-full bg-gray-50 px-5 py-4 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-400 transition-all duration-300 outline-none font-bold text-gray-900 placeholder:text-gray-300" 
                required 
                placeholder="e.g. John Doe"
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)} 
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-black text-gray-900 border-l-4 border-blue-600 pl-3 uppercase tracking-widest text-[10px]">Order Items</label>
                <button type="button" onClick={addItem} className="text-blue-600 text-xs font-black uppercase tracking-widest flex items-center gap-1 hover:underline">
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl group border border-gray-100">
                    <select 
                      className="flex-1 bg-white px-4 py-2.5 border border-gray-100 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-50 shadow-sm"
                      value={item.product}
                      onChange={e => {
                        const newItems = [...items];
                        newItems[index].product = e.target.value;
                        setItems(newItems);
                      }}
                      required
                    >
                      <option value="">Select a product</option>
                      {activeProducts.map((p: any) => (
                        <option key={p._id} value={p._id}>{p.name} (${p.price} - {p.stockQuantity} avlbl)</option>
                      ))}
                    </select>
                    <div className="flex items-center bg-white rounded-xl overflow-hidden px-2 h-10">
                      <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter mr-2">QTY</span>
                      <input 
                        type="number" 
                        min="1" 
                        className="p-1 w-12 text-center text-sm font-black outline-none focus:bg-blue-50 bg-transparent" 
                        value={item.quantity}
                        onChange={e => {
                          const newItems = [...items];
                          newItems[index].quantity = Number(e.target.value);
                          setItems(newItems);
                        }}
                        required
                      />
                    </div>
                    {items.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeItem(index)} 
                        className="text-gray-300 hover:text-red-500 hover:bg-white p-2 rounded-xl transition-all"
                      >
                        <Plus className="w-4 h-4 rotate-45" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg active:scale-95"
            >
              Confirm and Process Order
            </button>
          </form>
        </div>
      </Modal>

      <WarningModal 
        isOpen={isStatusWarningOpen}
        onClose={() => { setIsStatusWarningOpen(false); setSelectedOrder(null); setPendingStatus(''); }}
        onConfirm={confirmStatusUpdate}
        title={pendingStatus === 'Cancelled' ? 'Cancel Order?' : 'Mark as Delivered?'}
        message={pendingStatus === 'Cancelled' 
          ? `Are you sure you want to cancel the order for "${selectedOrder?.customerName}"? This will return the items to stock and notify the user.`
          : `Mark order for "${selectedOrder?.customerName}" as delivered? This will complete the order lifecycle permanently.`}
        type={pendingStatus === 'Cancelled' ? 'danger' : 'info'}
        confirmText={pendingStatus === 'Cancelled' ? 'Yes, Cancel Order' : 'Yes, Mark Delivered'}
        isLoading={isUpdatingStatus}
      />

      {filteredOrders.length > 0 ? (
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-50">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Details</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Total</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-xs font-black text-gray-400 uppercase tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {filteredOrders.map((order: any) => (
                <tr key={order._id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="px-6 py-5 whitespace-nowrap text-sm font-black text-gray-900">
                    <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-lg">#{order._id.toString().slice(-4)}</span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-800 font-bold">{order.customerName}</td>
                  <td className="px-6 py-5 text-sm text-gray-500">
                    <div className="flex flex-col gap-1.5">
                      {order.items.map((i: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-sm" />
                          <span className="text-xs font-medium text-gray-600 line-clamp-1">{i.product?.name} <span className="font-black text-gray-400">×{i.quantity}</span></span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-900 font-black">${order.totalPrice.toLocaleString()}</td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`px-4 py-1 inline-flex text-[10px] leading-5 font-black uppercase rounded-lg tracking-wider ${
                      order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' :
                      order.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' :
                      order.status === 'Shipped' ? 'bg-blue-50 text-blue-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-right">
                    <select 
                      value={order.status}
                      onChange={(e) => openStatusWarning(order, e.target.value)}
                      className="bg-white px-4 py-2 border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 outline-none focus:ring-4 focus:ring-blue-50 transition-all shadow-sm"
                    >
                      {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState 
          title={statusFilter === 'All' ? 'No Orders Market Yet' : `No ${statusFilter} Orders`}
          message={statusFilter === 'All' 
            ? 'Your sales history is empty. Start by processing your first customer order.' 
            : `You don't have any orders with the status "${statusFilter}" currently.`}
          Icon={ShoppingBag}
          action={statusFilter === 'All' ? (
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95"
            >
              Process Your First Order
            </button>
          ) : (
            <button 
              onClick={() => setStatusFilter('All')}
              className="bg-gray-100 text-gray-700 px-6 py-2 rounded-xl font-bold hover:bg-gray-200 transition-all"
            >
              Clear Filter
            </button>
          )}
        />
      )}
    </div>
  );
}
