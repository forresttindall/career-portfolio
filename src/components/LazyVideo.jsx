import { useEffect, useRef, useState } from 'react';
import { CAPTURE } from '../intro';
import { quietVideo } from '../utils/quietVideo';

// Muted, looping video that only downloads when it scrolls near the viewport and pauses when it
// leaves. Unlike <img loading="lazy">, browsers start fetching autoplay videos immediately, so a
// video far down the page would otherwise compete with the first paint.
const LazyVideo = ({ src, poster, alt, className, style, rootMargin = '300px' }) => {
  const ref = useRef(null);
  // Capture tools load the page once and may never scroll near a video, so load straight away there.
  const [near, setNear] = useState(CAPTURE);
  // The video's own aspect ratio, kept once known so releasing the source (below) never changes its size:
  // an empty <video> falls back to 300x150, and a size change above the viewport moves the page (WebKit has
  // no scroll anchoring to compensate).
  const [ratio, setRatio] = useState(null);

  useEffect(() => {
    const el = ref.current;
    quietVideo(el);
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          el.muted = true;
          el.play?.().catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      },
      { rootMargin },
    );
    // A screen or more away: drop the source so the browser frees the decoded video (the poster shows until
    // it comes back, and the file is in the HTTP cache by then). iOS reloads a tab that holds too much media
    // memory, which threw visitors back to the top of the long homepage.
    const farIo = CAPTURE ? null : new IntersectionObserver(
      ([entry]) => { if (!entry.isIntersecting) setNear(false); },
      { rootMargin: '150% 0px' },
    );
    io.observe(el);
    farIo?.observe(el);
    return () => { io.disconnect(); farIo?.disconnect(); };
  }, [rootMargin]);

  // Releasing: React removes the src attribute, but the element keeps its buffered media until load() runs.
  useEffect(() => {
    const el = ref.current;
    if (!el || near || CAPTURE) return;
    if (el.currentSrc) el.load();
  }, [near]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={poster}
      aria-label={alt}
      className={className}
      style={ratio ? { aspectRatio: ratio, ...style } : style}
      onLoadedMetadata={(ev) => {
        const v = ev.currentTarget;
        if (v.videoWidth && v.videoHeight) setRatio(`${v.videoWidth} / ${v.videoHeight}`);
      }}
      autoPlay={near}
      muted
      loop
      playsInline
      preload={near ? 'auto' : 'none'}
    />
  );
};

export default LazyVideo;
