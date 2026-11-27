import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProductListPage from './pages/ProductListPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Route>
    </Routes>
  );
}
