import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import ProductForm from '../components/ProductForm';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setNotFound(false);
    setLoadError('');

    api
      .get(`/products/${id}`, { signal: controller.signal })
      .then((res) => {
        if (!active) return;
        setInitialData(res.data);
      })
      .catch((err) => {
        if (axios.isCancel(err) || controller.signal.aborted || !active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setLoadError(err.response?.data?.message || err.message || 'Không thể tải thông tin sản phẩm');
        }
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  const handleUpdate = async (productData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setServerErrors({});
    setFormError('');

    try {
      await api.put(`/products/${id}`, productData);
      showToast('Đã cập nhật sản phẩm');
      navigate('/products');
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else if (err.response?.status === 409) {
        setServerErrors({ sku: err.response.data?.message || 'SKU đã tồn tại' });
      } else if (err.response?.data?.field) {
        setServerErrors({ [err.response.data.field]: err.response.data.message });
      } else {
        setFormError(err.response?.data?.message || err.message || 'Có lỗi xảy ra khi cập nhật sản phẩm');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div data-testid="loading" className="state-box">
        Đang tải dữ liệu sản phẩm...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="page-container">
        <div className="state-box state-error">
          <p>Không tìm thấy sản phẩm</p>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
            Về danh sách
          </button>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="page-container">
        <div data-testid="error-message" className="state-box state-error">
          <p>{loadError}</p>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
            Về danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sửa sản phẩm</h1>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
          Quay lại
        </button>
      </div>
      <ProductForm
        initialData={initialData}
        onSubmit={handleUpdate}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        formError={formError}
      />
    </div>
  );
}
