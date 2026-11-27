import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';

const PAGE_LIMIT = 10;

function parsePage(rawPage) {
  const num = Number(rawPage);
  if (!Number.isInteger(num) || num < 1) return 1;
  return num;
}

/**
 * Trang danh sách sản phẩm: tìm kiếm, lọc, phân trang, đồng bộ URL và xoá sản phẩm.
 */
export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const urlQ = (searchParams.get('q') ?? '').trim();
  const urlCategory = searchParams.get('category') ?? '';
  const urlStatus = searchParams.get('status') ?? '';
  const urlPage = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Đồng bộ ô tìm kiếm khi URL thay đổi (ví dụ bấm Back/Forward trình duyệt)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Tải danh sách danh mục từ API
  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active) setCategories(res.data ?? []);
      })
      .catch(() => {
        // Nếu tải danh mục lỗi, bảng vẫn dùng fallback categoryNames
      });
    return () => {
      active = false;
    };
  }, []);

  // Cập nhật URL với các tham số mới
  function updateUrlParams(next, replace = false) {
    const merged = {
      q: next.q !== undefined ? next.q : urlQ,
      category: next.category !== undefined ? next.category : urlCategory,
      status: next.status !== undefined ? next.status : urlStatus,
      page: next.page !== undefined ? next.page : urlPage,
    };

    const params = {};
    if (merged.q) params.q = merged.q;
    if (merged.category) params.category = merged.category;
    if (merged.status) params.status = merged.status;
    params.page = String(merged.page);

    setSearchParams(params, { replace });
  }

  // Debounce 400ms cho ô tìm kiếm
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return;

    const timer = setTimeout(() => {
      updateUrlParams({ q: trimmed, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, urlQ]);

  const { data: products, total, loading, error } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: PAGE_LIMIT,
    reloadKey,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Xử lý trường hợp biên: page trên URL vượt quá tổng số trang thực tế (ví dụ page=999)
  useEffect(() => {
    if (!loading && !error && total > 0 && urlPage > totalPages) {
      updateUrlParams({ page: totalPages }, true);
    }
  }, [loading, error, total, urlPage, totalPages]);

  const categoriesMap = {};
  for (const c of categories) {
    categoriesMap[c.id] = c.name;
  }

  function handleCategoryChange(e) {
    updateUrlParams({ category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    updateUrlParams({ status: e.target.value, page: 1 });
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateUrlParams({ page: nextPage });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      setReloadKey((k) => k + 1);
    } catch (err) {
      showToast(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="filter-select"
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error">
          <p data-testid="error-message">{error}</p>
          <button
            type="button"
            className="btn-primary"
            data-testid="retry-button"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoriesMap={categoriesMap}
            onEdit={(product) => navigate(`/products/${product.id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="btn-secondary"
              data-testid="page-prev"
              disabled={urlPage <= 1}
              onClick={() => handlePageChange(urlPage - 1)}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {urlPage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn-secondary"
              data-testid="page-next"
              disabled={urlPage >= totalPages}
              onClick={() => handlePageChange(urlPage + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        productName={deleteTarget?.name ?? ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
