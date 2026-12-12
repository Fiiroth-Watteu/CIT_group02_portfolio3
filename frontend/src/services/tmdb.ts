
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// The person ID from our IMDb database is used to find the person on TMDB.
interface TMDBFindResponse {
  person_results: {
    id: number;
  }[];
}

// TMDB returns profile image paths for a person.
interface TMDBImagesResponse {
  profiles: {
    file_path: string;
  }[];
}

// Find the corresponding TMDB person ID using the IMDb ID.
export async function findTMDBPersonId(
  imdbId: string
): Promise<number | null> {
  const response = await fetch(
    `${TMDB_BASE_URL}/find/${encodeURIComponent(imdbId)}?external_source=imdb_id&api_key=${TMDB_API_KEY}`
  );

  if (!response.ok) {
    throw new Error('Could not find person on TMDB.');
  }

  const data: TMDBFindResponse = await response.json();

  // Return null if TMDB has no matching person.
  return data.person_results[0]?.id ?? null;
}

// Fetch all available profile images for a TMDB person ID.
export async function getTMDBPersonImages(
  personId: number
): Promise<string[]> {
  const response = await fetch(
    `${TMDB_BASE_URL}/person/${personId}/images?api_key=${TMDB_API_KEY}`
  );

  if (!response.ok) {
    throw new Error('Could not load person images from TMDB.');
  }

  const data: TMDBImagesResponse = await response.json();

  // Convert each image path into a complete image URL.
  return data.profiles.map(
    (profile) => `${TMDB_IMAGE_BASE_URL}${profile.file_path}`
  );
}
