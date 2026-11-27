import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

/**
 * Custom hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang.
 * Tự động huỷ request cũ bằng AbortController khi tham số thay đổi để tránh race condition.
 */
export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const params = { page, limit };
        const trimmedQ = q.trim();
        if (trimmedQ) params.q = trimmedQ;
        if (category) params.category = category;
        if (status) params.status = status;

        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });

        if (!active) return;
        setData(res.data?.data ?? []);
        setTotal(res.data?.total ?? 0);
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        if (!active) return;
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  const refetch = () => setReloadKey((k) => k + 1);

  return { data, total, loading, error, refetch };
}
