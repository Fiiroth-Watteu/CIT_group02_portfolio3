
import { Pagination as BootstrapPagination } from 'react-bootstrap'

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
    <nav aria-label="Pagination">
      <BootstrapPagination className="title-pagination">
        <BootstrapPagination.Prev
          disabled={!prev || loading}
          onClick={handlePrevious}
        >
          Previous
        </BootstrapPagination.Prev>

        {pages.map((page) => (
          <BootstrapPagination.Item
            key={page.number}
            active={page.number === currentPage}
            disabled={!page.url || loading}
            onClick={() => {
              if (page.url) {
                onPageChange(page.url)
              }
            }}
          >
            {page.number}
          </BootstrapPagination.Item>
        ))}

        <BootstrapPagination.Next
          disabled={!next || loading}
          onClick={handleNext}
        >
          Next
        </BootstrapPagination.Next>
      </BootstrapPagination>
    </nav>
  )
}

export default Pagination
