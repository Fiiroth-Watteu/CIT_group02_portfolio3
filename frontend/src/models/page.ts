// Represents a paginated response returned by the backend API.
// T allows this interface to work with different types of items.
export interface Page<T> {
  // The items returned on the current page.
  items: T[];

  // URL for the previous page, or null if this is the first page.
  prev: string | null;

  // URL for the next page, or null if this is the last page.
  next: string | null;
}