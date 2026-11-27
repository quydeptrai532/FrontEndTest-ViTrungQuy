import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { validateProductForm } from '../utils/format.js';
import { useToast } from '../context/ToastContext.jsx';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

/**
 * Trang thêm mới (/products/new) và chỉnh sửa (/products/:id/edit) sản phẩm.
 */
export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      setLoading(true);
      setLoadError('');
      try {
        const catRes = await api.get('/categories');
        if (!active) return;
        setCategories(catRes.data ?? []);

        if (isEdit) {
          const prodRes = await api.get(`/products/${id}`);
          if (!active) return;
          const p = prodRes.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price ?? '',
            stock: p.stock ?? '',
            status: p.status ?? 'active',
          });
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || 'Không thể tải dữ liệu');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateProductForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const errData = err.response?.data;
      if ((status === 409 || status === 400) && errData?.field) {
        setErrors({ [errData.field]: errData.message });
      } else if (status === 404) {
        setLoadError('Không tìm thấy sản phẩm');
      } else {
        setErrors({ form: errData?.message || 'Có lỗi xảy ra khi lưu sản phẩm' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="page-section">
        <div className="state-box" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="page-section">
        <div className="state-box state-error">
          <p data-testid="error-message">{loadError}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/products')}
          >
            Quay lại danh sách
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate('/products')}
        >
          Quay lại
        </button>
      </div>

      <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        {errors.form && <p className="field-error">{errors.form}</p>}

        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Ví dụ: Bàn phím cơ K87"
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ví dụ: KEY-0001"
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Giá (₫)</label>
            <input
              id="price"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              placeholder="Ví dụ: 1290000"
            />
            {errors.price && (
              <p className="field-error" data-testid="field-error-price">
                {errors.price}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="stock">Tồn kho</label>
            <input
              id="stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              placeholder="Ví dụ: 10"
            />
            {errors.stock && (
              <p className="field-error" data-testid="field-error-stock">
                {errors.stock}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && (
            <p className="field-error" data-testid="field-error-status">
              {errors.status}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            disabled={submitting}
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
          <button
            type="submit"
            className="btn-primary"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </section>
  );
}
