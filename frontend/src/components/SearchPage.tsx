import { useSearchParams } from 'react-router';
import TitleSearchResults from './TitleSearchResults';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const offset = Number(searchParams.get('offset') ?? 0);

  function changeOffset(newOffset: number) {
    setSearchParams({ q, offset: String(newOffset) });
  }
  if (!q) return <p>Type something in the search bar to search.</p>;

  return (
    <>
      <h1>Results for "{q}"</h1>
      <h2>Titles</h2>
      <TitleSearchResults q={q} offset={offset} onOffsetChange={changeOffset} />
      <h2>Persons</h2>
      <p>(Sadeka PersonSearchResults)</p>
    </>
  );
 }

export default SearchPage;