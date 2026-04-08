'use client';

import { useEffect, useState, useRef } from 'react';

const DEBUG_POSTS = [
  { id: '1', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo1/600/800', permalink: '#', timestamp: '2026-04-01' },
  { id: '2', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo2/600/800', permalink: '#', timestamp: '2026-04-02' },
  { id: '3', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo3/600/800', permalink: '#', timestamp: '2026-04-03' },
  { id: '4', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo4/600/800', permalink: '#', timestamp: '2026-04-04' },
  { id: '5', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo5/600/800', permalink: '#', timestamp: '2026-04-05' },
  { id: '6', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo6/600/800', permalink: '#', timestamp: '2026-04-06' },
  { id: '7', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo7/600/800', permalink: '#', timestamp: '2026-04-07' },
  { id: '8', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/tattoo8/600/800', permalink: '#', timestamp: '2026-04-08' },
  { id: '9', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/ink1/600/800', permalink: '#', timestamp: '2026-04-08' },
  { id: '10', media_type: 'IMAGE', media_url: 'https://picsum.photos/seed/ink2/600/800', permalink: '#', timestamp: '2026-04-08' },
];

const USE_DEBUG = false;

export default function InstagramFeed() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef(null);
  const isScrolling = useRef(false);

  useEffect(() => {
    fetch('/api/instagram')
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          if (USE_DEBUG) { setPosts(DEBUG_POSTS); }
          else { setError(data.error); }
          return;
        }
        const real = data.data.filter(p => p.media_type === 'IMAGE' || p.media_type === 'VIDEO' || p.media_type === 'CAROUSEL_ALBUM');
        setPosts(USE_DEBUG ? [...real, ...DEBUG_POSTS] : real);
      })
      .catch(() => {
        if (USE_DEBUG) setPosts(DEBUG_POSTS);
        else setError('Feed konnte nicht geladen werden.');
      });
  }, []);

  useEffect(() => {
    if (!posts.length) return;

    const handleWheel = (e) => {
      e.preventDefault();
      if (isScrolling.current) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      setCurrentIndex(prev => {
        const next = prev + dir;
        if (next < 0 || next >= posts.length) return prev;
        isScrolling.current = true;
        setTimeout(() => { isScrolling.current = false; }, 600);
        return next;
      });
    };

    const el = containerRef.current;
    if (el) el.addEventListener('wheel', handleWheel, { passive: false });
    return () => { if (el) el.removeEventListener('wheel', handleWheel); };
  }, [posts.length]);

  // Touch
  const touchStartY = useRef(0);
  const handleTouchStart = (e) => { touchStartY.current = e.touches[0].clientY; };
  const handleTouchEnd = (e) => {
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 30) {
      const dir = diff > 0 ? 1 : -1;
      setCurrentIndex(prev => Math.max(0, Math.min(posts.length - 1, prev + dir)));
    }
  };

  if (error) return <p className="feed-error">{error}</p>;
  if (!posts.length) return <p className="feed-loading">Lade Feed...</p>;

  const reversed = [...posts].reverse();

  return (
    <>
      <div
        className="gallery"
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="gallery-stack">
          {reversed.map((post, i) => {
            const reverseIndex = reversed.length - 1 - i;
            const diff = reverseIndex - currentIndex;
            const atCenter = diff <= 0;
            const translateX = atCenter ? '0px' : '-110vw';
            const zIndex = currentIndex - diff;

            return (
              <div
                key={post.id}
                className="gallery-card"
                style={{
                  transform: `translateX(${translateX})`,
                  zIndex,
                }}
                onClick={() => diff === 0 && setSelected(post)}
              >
                <img
                  src={post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url}
                  alt=""
                />
                {post.media_type === 'VIDEO' && (
                  <div className="gallery-play-icon">&#9654;</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="gallery-counter">{currentIndex + 1} / {posts.length}</div>
      </div>

      {selected && <Lightbox post={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function Lightbox({ post, onClose }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="lightbox" onClick={onClose}>
      <div className="lightbox-content" onClick={e => e.stopPropagation()}>
        {post.media_type === 'VIDEO' ? (
          <video src={post.media_url} controls autoPlay playsInline className="lightbox-media" />
        ) : (
          <img src={post.media_url} alt="" className="lightbox-media" />
        )}
        <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="lightbox-ig-link">
          Auf Instagram ansehen
        </a>
        <button className="lightbox-close" onClick={onClose}>&times;</button>
      </div>
    </div>
  );
}
