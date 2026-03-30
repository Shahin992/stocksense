import { useGetDashboardStatsQuery } from '../redux/api/apiSlice';
import { ShoppingBag, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';

export default function Dashboard() {
  const { data: dashboardData, isLoading, isError, refetch } = useGetDashboardStatsQuery();

  if (isLoading) {
    return <LoadingState message="Preparing your dashboard..." />;
  }

  if (isError) {
    return <ErrorState onRetry={refetch} />;
  }

  const { stats, productSummary, recentActivities } = dashboardData?.data || {};

  const statCards = [
    { name: 'Pending Orders', value: stats?.pendingOrdersCount || 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { name: 'Completed Orders', value: stats?.completedOrdersCount || 0, icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Revenue Today', value: `$${(stats?.revenueToday || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Low Stock Items', value: stats?.lowStockItemsCount || 0, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-2xl shadow-sm p-6 flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <Icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{stat.name}</p>
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h2 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
            Product Inventory Summary
          </h2>
          <div className="space-y-4">
            {productSummary && productSummary.length > 0 ? productSummary.map((product: any) => (
              <div key={product._id} className="flex justify-between items-center py-3 group">
                <span className="font-bold text-gray-700 group-hover:text-blue-600 transition-colors">{product.name}</span>
                <span className={`px-4 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${
                  product.stockQuantity === 0 ? 'bg-red-50 text-red-600' :
                  product.stockQuantity <= product.minStockThreshold ? 'bg-amber-50 text-amber-600' :
                  'bg-emerald-50 text-emerald-600'
                }`}>
                  {product.stockQuantity} left &bull; {product.status}
                </span>
              </div>
            )) : (
              <p className="text-gray-400 text-center py-8 text-sm font-medium italic">No intelligence data yet</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h2 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-purple-600 rounded-full" />
            Live System Activity
          </h2>
          <div className="space-y-6">
            {recentActivities && recentActivities.length > 0 ? recentActivities.map((log: any) => (
              <div key={log._id} className="flex space-x-4 items-start relative pb-6 last:pb-0">
                <div className="mt-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-50 shadow-sm z-10" />
                <div className="flex-1">
                  <p className="text-sm text-gray-800 font-bold leading-tight">{log.action}</p>
                  <p className="text-[10px] text-gray-400 font-black uppercase mt-1 tracking-widest">
                    {new Date(log.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
              </div>
            )) : (
              <p className="text-gray-400 text-center py-8 text-sm font-medium italic">Scanning for activity...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
