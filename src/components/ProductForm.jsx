import { useEffect, useState } from 'react';
import api from '../api/axiosClient';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export default function ProductForm({ initialData = null, onSubmit, isSubmitting, serverErrors = {}, formError = '' }) {
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => setCategories(res.data || []))
      .catch((err) => {
        if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          console.error('Lỗi lấy danh mục:', err);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        sku: initialData.sku || '',
        category: initialData.category || '',
        price: initialData.price !== undefined ? String(initialData.price) : '',
        stock: initialData.stock !== undefined ? String(initialData.stock) : '',
        status: initialData.status || 'active',
      });
    }
  }, [initialData]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedName = form.name.trim();

    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm bắt buộc từ 3 đến 100 ký tự';
    }

    if (!form.sku || !SKU_REGEX.test(form.sku)) {
      newErrors.sku = 'SKU bắt buộc đúng dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
    }

    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    const priceStr = String(form.price).trim();
    const priceNum = Number(priceStr);
    if (priceStr === '' || !Number.isFinite(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá sản phẩm phải là số lớn hơn 0';
    }

    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    });
  };

  return (
    <form data-testid="product-form" onSubmit={handleSubmit} className="product-form" noValidate>
      {formError && <div className="form-alert-error">{formError}</div>}

      <div className="form-group">
        <label htmlFor="name">Tên sản phẩm *</label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          className={errors.name ? 'input-error' : ''}
        />
        {errors.name && (
          <span data-testid="field-error-name" className="error-text">
            {errors.name}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="sku">Mã SKU *</label>
        <input
          id="sku"
          name="sku"
          type="text"
          value={form.sku}
          onChange={handleChange}
          placeholder="Ví dụ: KEY-0001"
          className={errors.sku ? 'input-error' : ''}
        />
        {errors.sku && (
          <span data-testid="field-error-sku" className="error-text">
            {errors.sku}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="category">Danh mục *</label>
        <select
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          className={errors.category ? 'input-error' : ''}
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <span data-testid="field-error-category" className="error-text">
            {errors.category}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="price">Giá (₫) *</label>
        <input
          id="price"
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          className={errors.price ? 'input-error' : ''}
        />
        {errors.price && (
          <span data-testid="field-error-price" className="error-text">
            {errors.price}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="stock">Tồn kho *</label>
        <input
          id="stock"
          name="stock"
          type="number"
          value={form.stock}
          onChange={handleChange}
          className={errors.stock ? 'input-error' : ''}
        />
        {errors.stock && (
          <span data-testid="field-error-stock" className="error-text">
            {errors.stock}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="status">Trạng thái</label>
        <select id="status" name="status" value={form.status} onChange={handleChange}>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          data-testid="submit-button"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </div>
    </form>
  );
}
