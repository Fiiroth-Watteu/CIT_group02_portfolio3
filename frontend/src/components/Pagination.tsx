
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

  const currentPage = prev
    ? (() => {
        const url = new URL(prev, 'http://localhost')
        const limit = Number(url.searchParams.get('limit')) || 20
        const offset = Number(url.searchParams.get('offset')) || 0

        return Math.floor(offset / limit) + 2
      })()
    : 1

  return (
    <nav className="pagination" aria-label="Pagination">

      <button
        type="button"
        disabled={!prev || loading}
        onClick={() => {
          if (prev) onPageChange(prev)
        }}
      >
        Prev
      </button>

      {prev && (
        <button
          type="button"
          disabled={loading}
          onClick={() => onPageChange(prev)}
        >
          {currentPage - 1}
        </button>
      )}

      <button type="button" disabled aria-current="page">
        {currentPage}
      </button>

      {next && (
        <button
          type="button"
          disabled={loading}
          onClick={() => onPageChange(next)}
        >
          {currentPage + 1}
        </button>
      )}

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
