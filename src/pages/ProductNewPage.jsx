import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function ProductNewPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleCreate = async (productData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setServerErrors({});
    setFormError('');

    try {
      await api.post('/products', productData);
      showToast('Đã thêm sản phẩm');
      navigate('/products');
    } catch (err) {
      if (err.response?.status === 409) {
        setServerErrors({ sku: err.response.data?.message || 'SKU đã tồn tại' });
      } else if (err.response?.data?.field) {
        setServerErrors({ [err.response.data.field]: err.response.data.message });
      } else {
        setFormError(err.response?.data?.message || err.message || 'Có lỗi xảy ra khi thêm sản phẩm');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Thêm sản phẩm</h1>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
          Quay lại
        </button>
      </div>
      <ProductForm
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        formError={formError}
      />
    </div>
  );
}
