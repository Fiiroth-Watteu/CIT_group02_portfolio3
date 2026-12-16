
interface PaginationProps {
  prev: string | null
  next: string | null
  loading: boolean
  onPageChange: (url: string) => void
}

function getCurrentPage(prev: string | null): number {
  if (!prev) {
    return 1
  }

  const url = new URL(prev, 'http://localhost')

  const limit = Number(url.searchParams.get('limit'))
  const offset = Number(url.searchParams.get('offset'))

  if (!limit || !Number.isFinite(offset)) {
    return 2
  }

  return Math.floor(offset / limit) + 2
}

function Pagination({
  prev,
  next,
  loading,
  onPageChange,
}: PaginationProps) {
  const currentPage = getCurrentPage(prev)

  const pages = [
    ...(prev
      ? [{ number: currentPage - 1, url: prev }]
      : []),

    { number: currentPage, url: null },

    ...(next
      ? [{ number: currentPage + 1, url: next }]
      : []),
  ]

  function handlePrevious() {
    if (prev) {
      onPageChange(prev)
    }
  }

  function handleNext() {
    if (next) {
      onPageChange(next)
    }
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={!prev || loading}
        onClick={handlePrevious}
      >
        Previous
      </button>

      {pages.map((page) => (
        <button
          key={page.number}
          type="button"
          disabled={!page.url || loading}
          aria-current={
            page.number === currentPage ? 'page' : undefined
          }
          onClick={() => {
            if (page.url) {
              onPageChange(page.url)
            }
          }}
        >
          {page.number}
        </button>
      ))}


      <button
        type="button"
        disabled={!next || loading}
        onClick={handleNext}
      >
        Next  
      </button> 
     </nav>  
   )
  }

  export default Pagination

