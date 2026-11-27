export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <div data-testid="pagination" className="pagination">
      <button
        type="button"
        data-testid="page-prev"
        className="btn btn-secondary btn-sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trước
      </button>

      <span data-testid="page-current" className="page-current">
        {page} / {totalPages}
      </span>

      <button
        type="button"
        data-testid="page-next"
        className="btn btn-secondary btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
      </button>
    </div>
  );
}
