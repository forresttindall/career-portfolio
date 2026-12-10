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
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={poster}
      aria-label={alt}
      className={className}
      style={style}
      autoPlay={near}
      muted
      loop
      playsInline
      preload={near ? 'auto' : 'none'}
    />
  );
};

export default LazyVideo;
