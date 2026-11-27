import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categoriesMap, setCategoriesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => {
        const map = {};
        for (const item of res.data || []) {
          map[item.id] = item.name;
        }
        setCategoriesMap(map);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          console.error('Lỗi lấy danh mục:', err);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    api
      .get('/products', {
        params: { page: 1, limit: 10 },
        signal: controller.signal,
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.data?.data ?? []);
      })
      .catch((err) => {
        if (axios.isCancel(err) || controller.signal.aborted || !active) return;
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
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
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((k) => k + 1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setDeleteTarget(null);
      showToast(err.response?.data?.message || 'Không thể xoá sản phẩm');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading ? (
        <div data-testid="loading" className="state-box">
          Đang tải danh sách sản phẩm...
        </div>
      ) : error ? (
        <div data-testid="error-message" className="state-box state-error">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-primary"
            onClick={handleRetry}
          >
            Thử lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div data-testid="empty-state" className="state-box">
          Không có sản phẩm nào.
        </div>
      ) : (
        <ProductTable
          products={products}
          categoriesMap={categoriesMap}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={(product) => setDeleteTarget(product)}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xoá"
        message={
          deleteTarget
            ? `Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget.name}" không?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        isDeleting={isDeleting}
      />
    </div>
  );
}
