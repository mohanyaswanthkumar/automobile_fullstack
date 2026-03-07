import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Spinner({ size = 'sm' }) {
  return <span className={`spinner${size === 'lg' ? ' spinner-lg' : ''}`} />;
}

export function PageLoader() {
  return (
    <div className="page-loading">
      <Spinner size="lg" />
    </div>
  );
}

export function Badge({ status }) {
  const map = {
    AVAILABLE: 'success', SOLD: 'danger', RESERVED: 'warning', UNDER_MAINTENANCE: 'neutral',
    PENDING: 'warning', CONFIRMED: 'info', PROCESSING: 'info', SHIPPED: 'purple',
    DELIVERED: 'success', CANCELLED: 'danger', REFUNDED: 'neutral',
    SUBMITTED: 'warning', ACKNOWLEDGED: 'info', IN_PROGRESS: 'info',
    PARTS_ORDERED: 'purple', COMPLETED: 'success',
    LOW: 'neutral', MEDIUM: 'info', HIGH: 'warning', URGENT: 'danger',
    ADMIN: 'accent', CUSTOMER: 'success', SALES: 'info', TECHNICIAN: 'purple',
    ACTIVE: 'success', INACTIVE: 'danger',
  };
  const cls = map[status] || 'neutral';
  return <span className={`badge badge-${cls}`}>{status?.replace(/_/g,' ')}</span>;
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  const start = Math.max(0, page - 2);
  const end   = Math.min(totalPages - 1, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);
  return (
    <div className="pagination">
      <button className="page-btn" disabled={page === 0} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft size={14} />
      </button>
      {start > 0 && <><button className="page-btn" onClick={() => onPageChange(0)}>1</button><span className="page-info">…</span></>}
      {pages.map(p => (
        <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => onPageChange(p)}>
          {p + 1}
        </button>
      ))}
      {end < totalPages - 1 && <><span className="page-info">…</span><button className="page-btn" onClick={() => onPageChange(totalPages - 1)}>{totalPages}</button></>}
      <button className="page-btn" disabled={page === totalPages - 1} onClick={() => onPageChange(page + 1)}>
        <ChevronRight size={14} />
      </button>
      <span className="page-info">Page {page + 1} of {totalPages}</span>
    </div>
  );
}

export function EmptyState({ icon, title, message, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, size = '' }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal-box${size === 'lg' ? ' modal-box-lg' : ''}`}>
        <div className="modal-head">
          <span className="modal-title">{title}</span>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-content">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function formatPrice(price) {
  if (!price && price !== 0) return '—';
  return '₹' + Number(price).toLocaleString('en-IN');
}

export function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

export function formatDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

export function errMsg(err) {
  return err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Something went wrong';
}
