
import { useEffect, useState } from 'react';
import { findTMDBPersonId, getTMDBPersonImages } from '../services/tmdb';

interface ImagesForProps {
  imdbId: string;
}

function ImagesFor({ imdbId }: ImagesForProps) {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchImages() {
      try {
        setLoading(true);
        setError('');

        // First find the person's TMDB ID using their IMDb ID.
        const tmdbPersonId = await findTMDBPersonId(imdbId);

        if (tmdbPersonId === null) {
          setImages([]);
          return;
        }

        // Then fetch all profile images using the TMDB person ID.
        const imageUrls = await getTMDBPersonImages(tmdbPersonId);
        setImages(imageUrls);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load images.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchImages();
  }, [imdbId]);

  if (loading) {
    return <p className="text-muted">Loading profile pictures...</p>;
  }

  if (error) {
    return <p className="text-danger">{error}</p>;
  }

  if (images.length === 0) {
    return <p className="text-muted">No profile pictures available.</p>;
  }

  return (
    <div className="row g-3">
      {images.map((imageUrl, index) => (
        <div className="col-6 col-md-4 col-lg-3" key={imageUrl}>
          <img
            src={imageUrl}
            alt={`Person profile ${index + 1}`}
            className="img-fluid rounded shadow-sm"
          />
        </div>
      ))}
    </div>
  );
}

export default ImagesFor;
