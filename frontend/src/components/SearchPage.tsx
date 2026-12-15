import { useSearchParams } from 'react-router';

function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';

  if (!q) return <p>Type something in the search bar to search.</p>;

  return (
    <>
      <h1>Results for "{q}"</h1>
      <h2>Titles</h2>
      <p>(title results)</p>
      <h2>Persons</h2>
      <p>(Sadeka PersonSearchResults)</p>
    </>
  );
}

export default SearchPage;