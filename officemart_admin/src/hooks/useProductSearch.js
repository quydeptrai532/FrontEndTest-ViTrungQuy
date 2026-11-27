import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

/**
 * Custom hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang.
 * Tự động huỷ request cũ bằng AbortController khi tham số thay đổi hoặc khi unmount.
 */
export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10, reloadKey = 0 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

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

        if (!controller.signal.aborted) {
          setData(res.data.data ?? []);
          setTotal(res.data.total ?? 0);
          setLoading(false);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        if (!controller.signal.aborted) {
          setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}
