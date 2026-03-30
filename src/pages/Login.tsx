import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/features/authSlice';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config/env';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleAuth = async (isDemo = false) => {
    setLoading(true);
    setError('');
    
    const currEmail = isDemo ? 'demo@example.com' : email;
    const currPassword = isDemo ? 'password123' : password;
    const currName = name || 'Demo User';

    try {
      if (isSignup) {
        try {
          // Attempt to create user first if signup
          await axios.post(`${API_BASE_URL}/users/create-user`, {
            name: currName,
            email: currEmail,
            password: currPassword,
            role: 'admin'
          });
        } catch (err: any) {
          // Ignore if user already exists
        }
      }

      if (isSignup) {
        setIsSignup(false);
        setLoading(false);
        return;
      }
      
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: currEmail,
        password: currPassword,
      });

      if (res.data?.success) {
        const { accessToken, user } = res.data.data;
        dispatch(setUser({ user, token: accessToken }));
        navigate('/dashboard');
      } else {
        setError('Login failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8 flex flex-col items-center">
          <img src="/logo.svg" alt="logo" className="w-16 h-16 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 font-outfit tracking-tight">StockSense</h1>
          <p className="text-gray-500 mt-2 font-medium">{isSignup ? 'Create an account' : 'Inventory Intelligence'}</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest">
            {error}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); handleAuth(); }} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 px-4 py-3 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-gray-900 shadow-sm"
                required={isSignup}
              />
            </div>
          )}
          
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 px-4 py-3 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-gray-900 shadow-sm"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 px-4 py-3 border border-gray-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none font-bold text-gray-900 shadow-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-lg active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : (isSignup ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        {!isSignup && (
          <div className="mt-6">
            <button
              onClick={() => handleAuth(true)}
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-lg active:scale-95"
            >
              Demo Login (Admin)
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors"
          >
            {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}
