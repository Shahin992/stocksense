import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../redux/store';
import { logout } from '../redux/features/authSlice';
import { apiSlice } from '../redux/api/apiSlice';
import { LayoutDashboard, Package, ShoppingCart, LogOut, AlertCircle } from 'lucide-react';

export default function Layout() {
  const { token, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const handleLogout = () => {
    // 1. Clear Local Storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // 2. Clear Cookies (Standard approach)
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    // 3. Reset API State (RTK Query Cache)
    dispatch(apiSlice.util.resetApiState());
    
    // 4. Update Auth State
    dispatch(logout());
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Restock Queue', path: '/restock-queue', icon: AlertCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-xl shadow-gray-200/50 z-20 flex flex-col h-screen fixed">
        <div className="h-24 flex items-center px-8 space-x-3">
          <div className="bg-gray-900 p-2 rounded-xl shadow-lg">
            <img src="/logo.svg" alt="logo" className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-black font-outfit text-gray-900 tracking-tighter">StockSense</h1>
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Enterprise v1.0</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'text-gray-500 hover:bg-blue-50/50 hover:text-blue-600'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                <span className="font-bold text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6">
          <div className="bg-gray-50 rounded-3xl p-5 mb-4">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-100">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-gray-900 truncate tracking-tight">
                  {user?.name || 'User'}
                </p>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                  {user?.role || 'Admin Account'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 py-3 bg-white text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-50 transition-all border border-gray-100"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-72 overflow-y-auto">
        <div className="p-10 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
