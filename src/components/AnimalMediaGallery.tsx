import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Film, X } from 'lucide-react';
import type { AnimalGalleryPhoto } from '../data/animals';

interface AnimalMediaGalleryProps {
  animalName: string;
  photos: AnimalGalleryPhoto[];
  videoUrl?: string;
}

export default function AnimalMediaGallery({ animalName, photos, videoUrl }: AnimalMediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const safePhotos = photos.length > 0 ? photos : [];
  const activePhoto = safePhotos[activeIndex] ?? safePhotos[0];

  function prevPhoto() {
    setShowVideo(false);
    setActiveIndex((i) => (i - 1 + safePhotos.length) % safePhotos.length);
  }

  function nextPhoto() {
    setShowVideo(false);
    setActiveIndex((i) => (i + 1) % safePhotos.length);
  }

  function getYouTubeEmbed(url: string): string | null {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
  }

  const embedUrl = videoUrl ? getYouTubeEmbed(videoUrl) : null;

  return (
    <div className="gallery-stack">
      <div className="detail-photo-wrap gallery-stage">
        {showVideo && videoUrl ? (
          embedUrl ? (
            <iframe
              src={embedUrl}
              title={`Video of ${animalName}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ width: '100%', height: '100%', border: 0 }}
            />
          ) : videoUrl.startsWith('data:video/') || videoUrl.endsWith('.mp4') || videoUrl.endsWith('.webm') ? (
            <video src={videoUrl} poster={activePhoto?.url} controls playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ padding: '24px', display: 'grid', placeItems: 'center', height: '100%', textAlign: 'center' }}>
              <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open external video clip
              </a>
            </div>
          )
        ) : activePhoto ? (
          <>
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              width={activePhoto.width || 720}
              height={activePhoto.height || 900}
              fetchPriority="high"
            />
            {safePhotos.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-nav-btn gallery-nav-prev"
                  aria-label="Previous photo"
                  onClick={prevPhoto}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="gallery-nav-btn gallery-nav-next"
                  aria-label="Next photo"
                  onClick={nextPhoto}
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              className="gallery-expand-btn"
              aria-label="Open full photo gallery"
              onClick={() => setLightboxOpen(true)}
            >
              <Expand size={16} aria-hidden="true" />
              <span className="tabular">
                {activeIndex + 1} / {safePhotos.length}
              </span>
            </button>
          </>
        ) : null}
      </div>

      {/* Clickable Thumbnail Strip */}
      {(safePhotos.length > 1 || videoUrl) && (
        <div className="gallery-thumbs" role="list" aria-label={`Photos and video of ${animalName}`}>
          {safePhotos.map((photo, index) => (
            <button
              key={photo.url + index}
              type="button"
              className="gallery-thumb-btn"
              aria-pressed={!showVideo && activeIndex === index}
              aria-label={`View photo ${index + 1}: ${photo.caption || photo.alt}`}
              onClick={() => {
                setShowVideo(false);
                setActiveIndex(index);
              }}
            >
              <img src={photo.url} alt="" width={120} height={150} loading="lazy" />
            </button>
          ))}
          {videoUrl && (
            <button
              type="button"
              className="gallery-thumb-btn gallery-thumb-video"
              aria-pressed={showVideo}
              aria-label={`Play video of ${animalName}`}
              onClick={() => setShowVideo(true)}
            >
              <Film size={20} aria-hidden="true" />
              <span>Video</span>
            </button>
          )}
        </div>
      )}

      {activePhoto?.caption && !showVideo && (
        <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>{activePhoto.caption}</p>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && activePhoto && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${animalName} photo lightbox`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="sheet-panel" style={{ maxWidth: '820px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong className="tabular">
                {animalName} ({activeIndex + 1} of {safePhotos.length})
              </strong>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLightboxOpen(false)}>
                <X size={16} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              style={{ maxHeight: '65dvh', width: 'auto', marginInline: 'auto', borderRadius: '14px' }}
            />
            <p style={{ fontSize: '0.9375rem', color: 'var(--color-muted)' }}>{activePhoto.caption || activePhoto.alt}</p>
            {safePhotos.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={prevPhoto}>
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={nextPhoto}>
                  <span>Next</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
