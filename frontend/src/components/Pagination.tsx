
interface PaginationProps {
  prev: string | null
  next: string | null
  loading: boolean
  onPageChange: (url: string) => void
}

function Pagination({
  prev,
  next,
  loading,
  onPageChange,
}: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={!prev || loading}
        onClick={() => {
          if (prev) onPageChange(prev)
        }}
      >
        Previous
      </button>

      <button
        type="button"
        disabled={!next || loading}
        onClick={() => {
          if (next) onPageChange(next)
        }}
      >
        Next
      </button>
    </nav>
  )
}

export default Pagination
