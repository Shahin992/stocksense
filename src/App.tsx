import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import RestockQueue from './pages/RestockQueue';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
                    <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
          <Route path="restock-queue" element={<RestockQueue />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
