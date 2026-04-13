type PaginationControlsProps = {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  loading: boolean
  onPrevious: () => void
  onNext: () => void
  onPageSizeChange: (pageSize: number) => void
}

export default function PaginationControls({
  page,
  pageSize,
  totalCount,
  totalPages,
  loading,
  onPrevious,
  onNext,
  onPageSizeChange,
}: PaginationControlsProps) {
  return (
    <div className="pagination-bar">
      <div className="pagination-summary">
        Showing {pageSize} items per page · Page {page} of {totalPages} · {totalCount} total
      </div>
      <div className="pagination-actions">
        <button type="button" className="secondary-button" disabled={page <= 1 || loading} onClick={onPrevious}>
          Previous
        </button>
        <button type="button" className="secondary-button" disabled={page >= totalPages || loading} onClick={onNext}>
          Next
        </button>
        <label>
          Page size
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>
    </div>
  )
}
