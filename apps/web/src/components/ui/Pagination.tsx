interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination-row">
      <button
        type="button"
        className="btn-light-pill"
        style={{ padding: "6px 14px", fontSize: "12px" }}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span className="pagination-label">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="btn-light-pill"
        style={{ padding: "6px 14px", fontSize: "12px" }}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
