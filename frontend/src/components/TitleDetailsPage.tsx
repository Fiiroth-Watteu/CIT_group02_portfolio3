
import { useEffect, useRef, useState } from 'react'
import './TitleDetailsPage.css'
import { Link } from 'react-router-dom'
import Pagination from './Pagination'
import { useAuth } from '../context/AuthContext'

interface TitleDetails {
  url: string
  type: string | null
  primary_title: string | null
  original_title: string | null
  start_year: number | null
  end_year: number | null
  plot: string | null
  genres: string[]
  avg_rating: number | null
  votes: number | null
  similar: string
  actors: string
}

interface Actor {
  url: string
  primary_name: string
  name_rating: number | null
}

interface ActorPage {
  items: Actor[]
  prev: string | null
  next: string | null
}

interface SimilarTitle {
  url: string
  primary_title: string
  similarity_score: number
}

interface SimilarPage {
  items: SimilarTitle[]
  prev: string | null
  next: string | null
}
interface RatingHistoryPage {
  items: {
    url: string
    rating_score: number
  }[]
  prev: string | null
  next: string | null
}
interface BookmarkPage {
  items: {
    title: {
      url: string
    }
  }[]
  prev: string | null
  next: string | null
}

async function getActorPage(url: string): Promise<ActorPage> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Could not load actors')
  }

  return response.json()
}

async function getSimilarPage(url: string): Promise<SimilarPage> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Could not load similar titles')
  }

  return response.json()
}

interface TitleDetailsPageProps {
  tconst: string
}

function TitleDetailsPage({ tconst }: TitleDetailsPageProps) {
  const { user, token } = useAuth()
  const [title, setTitle] = useState<TitleDetails | null>(null)
  const [selectedRating, setSelectedRating] = useState<number | ''>('')
  const [ratingMessage, setRatingMessage] = useState('')
  const [ratingError, setRatingError] = useState('')
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [bookmarkMessage, setBookmarkMessage] = useState('')
  const [bookmarkError, setBookmarkError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [actors, setActors] = useState<Actor[]>([])
  const [actorsPrev, setActorsPrev] = useState<string | null>(null)
  const [actorsNext, setActorsNext] = useState<string | null>(null)
  const [actorsLoading, setActorsLoading] = useState(false)
  const [actorsError, setActorsError] = useState('')

  const [similarTitles, setSimilarTitles] = useState<SimilarTitle[]>([])
  const [similarPrev, setSimilarPrev] = useState<string | null>(null)
  const [similarNext, setSimilarNext] = useState<string | null>(null)
  const [similarLoading, setSimilarLoading] = useState(false)
  const [similarError, setSimilarError] = useState('')
  const similarSectionRef = useRef<HTMLDivElement>(null)
useEffect(() => {
  let cancelled = false

  async function checkBookmark() {
    setIsBookmarked(false)

    if (!user || !token) {
      return
    }

    try {
      let url: string | null =
        `/api/users/${user.id}/title-bookmarks?limit=100`

      while (url && !cancelled) {
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error('Could not load bookmarks')
        }

        const data: BookmarkPage = await response.json()

        const alreadyBookmarked = data.items.some(
          (item) => item.title.url === `/api/titles/${tconst}`
        )

        if (alreadyBookmarked) {
          if (!cancelled) {
            setIsBookmarked(true)
          }
          return
        }

        url = data.next
      }
    } catch (error) {
      if (!cancelled) {
        console.error('Could not load bookmark:', error)
      }
    }
  }

  checkBookmark()

  return () => {
    cancelled = true
  }
}, [user, token, tconst])

useEffect(() => {
  let cancelled = false

  async function loadPreviousRating() {
    setSelectedRating('')

    if (!user || !token) {
      return
    }

    try {
      let url: string | null =
        `/api/users/${user.id}/ratings?limit=100`

      while (url && !cancelled) {
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
  const errorText = await response.text()
  console.error('Rating API error:', response.status, errorText)
  throw new Error('Could not load previous rating')
}

        const data: RatingHistoryPage = await response.json()

        const previousRating = data.items.find(
          (item) => item.url === `/api/titles/${tconst}`
        )

        if (previousRating) {
          if (!cancelled) {
            setSelectedRating(previousRating.rating_score)
          }
          return
        }

        url = data.next
      }
    } catch (error) {
      if (!cancelled) {
        console.error('Could not load previous rating:', error)
      }
    }
  }

  loadPreviousRating()

  return () => {
    cancelled = true
  }
}, [user, token, tconst])

async function handleRating() {
  setRatingMessage('')
  setRatingError('')

  if (!user || !token) {
    setRatingError('Please log in first.')
    return
  }

  if (selectedRating === '') {
    setRatingError('Please select a rating.')
    return
  }

  try {
    const response = await fetch(
      `/api/users/${user.id}/ratings/${tconst}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating_score: selectedRating,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      setRatingError(data.error || 'Could not save rating.')
      return
    }

    setRatingMessage('Your rating has been saved!')
  } catch {
    setRatingError('Could not connect to the server.')
  }
}
async function handleBookmark() {
  setBookmarkMessage('')
  setBookmarkError('')

  if (!user || !token) {
    setBookmarkError('Please log in first.')
    return
  }

  try {
    const response = await fetch(
      `/api/users/${user.id}/title-bookmarks`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: `/api/titles/${tconst}`,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      setBookmarkError(data.error || 'Could not save bookmark.')
      return
    }

    setIsBookmarked(true)
    setBookmarkMessage('Title bookmarked successfully!')
  } catch {
    setBookmarkError('Could not connect to the server.')
  }
}
async function handleRemoveBookmark() {
  setBookmarkMessage('')
  setBookmarkError('')

  if (!user || !token) {
    setBookmarkError('Please log in first.')
    return
  }

  try {
    const response = await fetch(
      `/api/users/${user.id}/title-bookmarks/${tconst}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

      if (!response.ok) {
        setBookmarkError('Could not remove bookmark.')
      return
      }

    setIsBookmarked(false)
    setBookmarkMessage('Bookmark removed successfully!')
  } catch {
    setBookmarkError('Could not connect to the server.')
  }
}
 // Temporary movie ID for testing
  

  useEffect(() => {
  let cancelled = false

  async function fetchTitle() {
    setLoading(true)
    setError('')
    setTitle(null)

    try {
      const response = await fetch(`/api/titles/${tconst}`)

      if (!response.ok) {
        throw new Error('Could not load movie details')
      }

      const data: TitleDetails = await response.json()

      if (!cancelled) {
        setTitle(data)
      }
    } catch {
      if (!cancelled) {
        setError('Movie details could not be loaded.')
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }
  }

  fetchTitle()

  return () => {
    cancelled = true
  }
}, [tconst])

  // Load popular actors
useEffect(() => {
  const actorsUrl = title?.actors

  if (typeof actorsUrl !== 'string') {
    setActors([])
    setActorsPrev(null)
    setActorsNext(null)
    setActorsError('')
    setActorsLoading(false)
    return
  }

  let cancelled = false

  async function fetchActors() {
    setActors([])
    setActorsPrev(null)
    setActorsNext(null)
    setActorsLoading(true)
    setActorsError('')

    try {
      const data = await getActorPage(actorsUrl!)

      if (!cancelled) {
        setActors(data.items)
        setActorsPrev(data.prev)
        setActorsNext(data.next)
      }
    } catch {
      if (!cancelled) {
        setActorsError('Popular actors could not be loaded.')
      }
    } finally {
      if (!cancelled) {
        setActorsLoading(false)
      }
    }
  }

  fetchActors()

  return () => {
    cancelled = true
  }
}, [title?.actors])

  // Load similar titles
useEffect(() => {
  const similarUrl = title?.similar

  if (typeof similarUrl !== 'string') {
    setSimilarTitles([])
    setSimilarPrev(null)
    setSimilarNext(null)
    setSimilarError('')
    setSimilarLoading(false)
    return
  }

  let cancelled = false

  async function fetchSimilarTitles() {
    setSimilarTitles([])
    setSimilarPrev(null)
    setSimilarNext(null)
    setSimilarLoading(true)
    setSimilarError('')

    try {
      const data = await getSimilarPage(similarUrl!)

      if (!cancelled) {
        setSimilarTitles(data.items)
        setSimilarPrev(data.prev)
        setSimilarNext(data.next)
      }
    } catch {
      if (!cancelled) {
        setSimilarError('Similar titles could not be loaded.')
      }
    } finally {
      if (!cancelled) {
        setSimilarLoading(false)
      }
    }
  }

  fetchSimilarTitles()

  return () => {
    cancelled = true
  }
}, [title?.similar])

  async function changeActorPage(url: string) {
    setActorsLoading(true)
    setActorsError('')

    try {
      const data = await getActorPage(url)
      setActors(data.items)
      setActorsPrev(data.prev)
      setActorsNext(data.next)
      console.log('Total actors:', data.items.length)
      console.log('Previous page:', data.prev)
      console.log('Next page:', data.next)
    } catch {
      setActorsError('Could not load this actor page.')
    } finally {
      setActorsLoading(false)
    }
  }

  async function changeSimilarPage(url: string) {
    const section = similarSectionRef.current
    const sectionTop = section?.getBoundingClientRect().top

    setSimilarLoading(true)
    setSimilarError('')

    try {
      const data = await getSimilarPage(url)
      setSimilarTitles(data.items)
      setSimilarPrev(data.prev)
      setSimilarNext(data.next)
            requestAnimationFrame(() => {
        if (section && sectionTop !== undefined) {
          const newTop = section.getBoundingClientRect().top
          window.scrollBy(0, newTop - sectionTop)
        }
      })
    } catch {
      setSimilarError('Could not load this similar titles page.')
    } finally {
      setSimilarLoading(false)
    }
  }

  if (loading) {
    return <p>Loading movie details...</p>
  }

  if (error || !title) {
    return <p>{error || 'Movie not found.'}</p>
  }

  return (
    <main className="title-page">
      
      {/* Main title information */}
      <section className="title-content">
        <div className="title-main">
          <h1 className="title-heading">
            {title.primary_title}
            {title.start_year && ` (${title.start_year})`}
          </h1>

          <div className="genres">
            {title.genres.map((genre) => (
              <span key={genre}>{genre}</span>
            ))}
          </div>

          <div className="plot">
            <h2>Plot</h2>
            <p>{title.plot || 'No plot description available.'}</p>
          </div>
        </div>

        <aside className="title-sidebar">
          <div className="rating-box">
            <h3>Average Rating</h3>
            <p>
              {title.avg_rating ?? 'Not rated'}
              {title.avg_rating !== null && ' / 10'}
            </p>
            {title.votes !== null && <small>{title.votes} votes</small>}
          </div>

          <div className="rating-box">
            <h3>Your Rating</h3>

            <select
              value={selectedRating}
              onChange={(e) =>
                setSelectedRating(
                 e.target.value === '' ? '' : Number(e.target.value)
                )
              }
            >
              <option value="">Select rating</option>

              {Array.from({ length: 10 }, (_, i) => i + 1).map((rating) => (
               <option key={rating} value={rating}>
                {rating}
               </option>
             ))}
            </select>

           <button
             type="button"
             onClick={handleRating}
             disabled={!user || !token}
           >
             Save Rating
           </button>

           {ratingMessage && <p>{ratingMessage}</p>}
           {ratingError && <p className="login-error">{ratingError}</p>}
          </div>

          <button
            className="bookmark-button"
            type="button"
            onClick={isBookmarked ? handleRemoveBookmark : handleBookmark}
            disabled={!user || !token}
          >
            {isBookmarked ? 'Remove Bookmark' : 'Bookmark'}
          </button>

          {bookmarkMessage && <p>{bookmarkMessage}</p>}
          {bookmarkError && <p className="login-error">{bookmarkError}</p>}
        </aside>
      </section>

      {/* Related sections */}
      <section className="related-content">
        <div className="related-section">
          <h2>Popular actors</h2>

          <div className="related-box">
            {actorsLoading ? (
              <p>Loading actors...</p>
            ) : actorsError ? (
              <p>{actorsError}</p>
            ) : actors.length === 0 ? (
              <p>No actors found.</p>
            ) : (
              actors.map((actor) => (
                <div className="actor-row" key={actor.url}>
                  <Link to={actor.url.replace('/api', '')}>
                    {actor.primary_name}
                  </Link>
                  <span>{actor.name_rating ?? 'Not rated'}</span>
                </div>
              ))
            )}

            
<Pagination
  prev={actorsPrev}
  next={actorsNext}
  loading={actorsLoading}
  onPageChange={changeActorPage}
/>

          </div>
        </div>

        <div className="related-section" ref={similarSectionRef}>
          <h2>Similar titles</h2>

          <div className="related-box">
            {similarLoading ? (
              <p>Loading similar titles...</p>
            ) : similarError ? (
              <p>{similarError}</p>
            ) : similarTitles.length === 0 ? (
              <p>No similar titles found.</p>
            ) : (
              similarTitles.map((item) => (
                <div className="similar-title-row" key={item.url}>
                  <Link to={item.url.replace('/api', '')}>
                    {item.primary_title}
                  </Link>
                  <span>{item.similarity_score}</span>
                </div>
              ))
            )}

            <Pagination
  prev={similarPrev}
  next={similarNext}
  loading={similarLoading}
  onPageChange={changeSimilarPage}
/>
          </div>
        </div>
      </section>
    </main>
  )
}

export default TitleDetailsPage
