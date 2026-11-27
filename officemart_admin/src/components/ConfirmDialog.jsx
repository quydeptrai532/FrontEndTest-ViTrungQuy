/**
 * Hộp thoại xác nhận xoá sản phẩm (tự làm, không dùng window.confirm).
 */
export default function ConfirmDialog({ open, productName, deleting, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true">
      <div className="confirm-dialog" data-testid="confirm-dialog">
        <h2>Xác nhận xoá</h2>
        <p>
          Bạn có chắc muốn xoá sản phẩm <strong>{productName}</strong> không?
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn-secondary"
            data-testid="confirm-no"
            disabled={deleting}
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn-danger"
            data-testid="confirm-yes"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
