import { useSearchParams } from 'react-router';
import { ButtonGroup, ToggleButton } from 'react-bootstrap';
import TitleSearchResults from './TitleSearchResults';
import type { SearchMode } from '../models/title';
import PersonSearchResults from './PersonSearchResults';

// Search modes offered to the user. Plain-language labels, because users don't know
// our database functions. weighted = 1-D.14, best = 1-D.12, exact = 1-D.11
const MODES: { value: SearchMode; label: string }[] = [
  { value: 'weighted', label: 'Best ranked' },
  { value: 'best', label: 'Most matching words' },
  { value: 'exact', label: 'All words' },
];

// Search results page for /search?q=...&mode=...&offset=...
// All search state lives in the URL, so a search can be bookmarked, shared
// and reached with the browser's back button.
function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const offset = Number(searchParams.get('offset') ?? 0);

  // The URL can contain anything, so only accept a known mode; otherwise use the default.
  const rawMode = searchParams.get('mode');
  const mode: SearchMode = MODES.some(m => m.value === rawMode)
    ? (rawMode as SearchMode)   // safe: checked on the line above
    : 'weighted';

  // Called by TitleSearchResults when the user changes page; keeps q and mode in the URL.
  function changeOffset(newOffset: number) {
    setSearchParams({ q, mode, offset: String(newOffset) });
  }

  // A new mode gives a different result list, so start again on page 1 (no offset).
  function changeMode(newMode: SearchMode) {
    setSearchParams({ q, mode: newMode });
  }

  if (!q) return <p>Type something in the search bar to search.</p>;

  return (
    <>
      <h1>Results for "{q}"</h1>

      {/* Mode switch: radio buttons styled as a button group */}
      <ButtonGroup className="mb-3">
        {MODES.map(m => (
          <ToggleButton
            key={m.value}
            id={`mode-${m.value}`}
            type="radio"
            variant="outline-primary"
            value={m.value}
            checked={mode === m.value}
            onChange={() => changeMode(m.value)}
          >
            {m.label}
          </ToggleButton>
        ))}
      </ButtonGroup>

      {/* Titles and persons are shown together on one page (design decision, 3-A.3) */}
      <h2>Titles</h2>
      <TitleSearchResults q={q} mode={mode} offset={offset} onOffsetChange={changeOffset} />
      {/* Person results come from Sadeka's component; it has its own heading and "Show more" */}
      <PersonSearchResults q={q} />
    </>
  );
}

export default SearchPage;