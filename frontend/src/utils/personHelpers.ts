
// Format a person's birth or death year.
// Show "Unknown" when the year is not available.
export function formatPersonYear(year: number | null): string {
  if (year === null) {
    return 'Unknown';
  }

  return String(year);
}

// Format a person's name rating.
// Show "N/A" when no rating is available.
export function formatNameRating(rating: number | null): string {
  if (rating === null) {
    return 'N/A';
  }

  return rating.toFixed(2);
}
