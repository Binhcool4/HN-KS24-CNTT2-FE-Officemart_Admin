import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axiosClient';
import ProductFilter from '../components/ProductFilter';
import ProductTable from '../components/ProductTable';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import useProductSearch from '../hooks/useProductSearch';
import { useToast } from '../context/ToastContext';

const LIMIT = 10;

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const urlQ = searchParams.get('q') ?? '';
  const q = urlQ.trim();
  const category = searchParams.get('category') ?? '';
  const status = searchParams.get('status') ?? '';
  const rawPageParam = searchParams.get('page');
  const parsedPage = Number(rawPageParam);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [categoriesMap, setCategoriesMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: products, total, loading, error, refetch } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const updateParams = (overrides, options = {}) => {
    const next = {
      q,
      category,
      status,
      page,
      ...overrides,
    };
    const nextParams = new URLSearchParams();
    if (next.q) nextParams.set('q', next.q);
    if (next.category) nextParams.set('category', next.category);
    if (next.status) nextParams.set('status', next.status);
    if (next.page && next.page > 1) nextParams.set('page', String(next.page));
    setSearchParams(nextParams, options);
  };

  // Tải danh sách danh mục từ API
  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        const map = {};
        for (const item of list) {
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

  // Đồng bộ ô tìm kiếm khi URL thay đổi (mở thẳng URL hoặc Back/Forward)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Debounce 400ms cho ô tìm kiếm
  useEffect(() => {
    const normalized = searchInput.trim();
    if (normalized === q) return undefined;

    const timer = setTimeout(() => {
      updateParams({ q: normalized, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, q, category, status]);

  // Chuẩn hoá page không hợp lệ trên URL (ví dụ page=-3, page=abc hoặc page=999)
  useEffect(() => {
    if (rawPageParam !== null && (!Number.isInteger(parsedPage) || parsedPage < 1)) {
      updateParams({ page: 1 }, { replace: true });
      return;
    }
    if (!loading && !error && page > totalPages) {
      updateParams({ page: totalPages }, { replace: true });
    }
  }, [rawPageParam, parsedPage, loading, error, page, totalPages]);

  const handleCategoryChange = (nextCategory) => {
    updateParams({
      q: searchInput.trim(),
      category: nextCategory,
      page: 1,
    });
  };

  const handleStatusChange = (nextStatus) => {
    updateParams({
      q: searchInput.trim(),
      status: nextStatus,
      page: 1,
    });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateParams({ page: nextPage });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      if (products.length === 1 && page > 1) {
        updateParams({ page: page - 1 });
      } else {
        refetch();
      }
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

      <ProductFilter
        searchText={searchInput}
        onSearchChange={setSearchInput}
        category={category}
        onCategoryChange={handleCategoryChange}
        status={status}
        onStatusChange={handleStatusChange}
        categories={categories}
      />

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
            onClick={refetch}
          >
            Thử lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div data-testid="empty-state" className="state-box">
          Không có sản phẩm nào.
        </div>
      ) : (
        <>
          <ProductTable
            products={products}
            categoriesMap={categoriesMap}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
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
