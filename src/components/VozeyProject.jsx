import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DecryptText from './DecryptText';
import ProjectNarrative from './ProjectNarrative';

const BLACK = 'var(--color-bg)';
const WHITE = 'var(--color-text)';

const VOZEY_IMAGES = [
  { src: '/images/iPad%20Pro%20on%20Stones.mp4', alt: 'Vozey podcast production website on an iPad Pro' },
  { src: '/images/Vozey/vozey-2.webp', alt: 'Vozey marketing website hero on a laptop' },
  { src: '/images/Vozey/vozey-2-copy.webp', alt: 'Vozey “Podcasting made easy” page on a laptop' },
];

const VOZEY_NARRATIVE = {
  meta: [
    'ROLE( Web Designer )',
    'TECH( Framer )',
  ],
  sections: [
    {
      label: 'Context',
      text: 'Vozey is an on-demand podcast production service. I was hired to elevate its online presence for investors and to design its marketing website.',
    },
    {
      label: 'Problem',
      text: 'Investors look a company up before they take the meeting. Vozey needed a site that explained a new kind of service in seconds and made an early-stage company look as credible and ambitious as the business it is building.',
    },
    {
      label: 'Process',
      text: 'I shaped how Vozey presents itself online: a clear message up front, a page structure that walks through the service step by step, and a bold visual direction carried by studio photography and the Vozey wordmark. The site was designed and built in Framer.',
    },
    {
      label: 'Result',
      text: 'Vozey now has a confident front door for investors and customers alike: a marketing site that says what the service does at a glance and looks ready for what comes next.',
    },
  ],
};

const VozeyProject = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [loadedBySrc, setLoadedBySrc] = useState({});

  useEffect(() => {
    const adjustRowHeights = () => {
      const isMobile = window.matchMedia('(max-width: 700px)').matches;
      const maxRowH = Math.round(Math.max(480, Math.min(820, window.innerHeight * 0.72)));
      const maxSingleRowH = Math.round(Math.max(580, Math.min(980, window.innerHeight * 0.82)));
      const rows = Array.from(document.querySelectorAll('.wim-row'));
      rows.forEach((row) => {
        const frames = Array.from(row.querySelectorAll('.wim-frame'));
        const imgs = Array.from(row.querySelectorAll('.wim-frame img, .wim-frame video'));
        if (frames.length !== imgs.length || frames.length === 0) return;
        if (isMobile) {
          frames.forEach((frame) => {
            frame.style.height = '';
          });
          return;
        }
        const heights = imgs.map((img, idx) => {
          const frame = frames[idx];
          const w = frame.getBoundingClientRect().width;
          const naturalW = img.naturalWidth || img.videoWidth || w;
          const naturalH = img.naturalHeight || img.videoHeight || w;
          const ratio = naturalH / naturalW;
          return Math.max(0, Math.round(w * ratio));
        });
        const single = row.classList.contains('wim-row--single');
        const maxCap = single ? maxSingleRowH : maxRowH;
        const minH = Math.min(...heights);
        const targetH = Math.min(Math.max(minH, Math.round(maxCap * 0.72)), maxCap);
        frames.forEach((frame) => {
          frame.style.height = `${targetH}px`;
        });
      });
    };
    const onLoad = (ev) => {
      if (ev && ev.target && (ev.target.tagName === 'IMG' || ev.target.tagName === 'VIDEO')) adjustRowHeights();
    };
    document.addEventListener('load', onLoad, true);
    document.addEventListener('loadedmetadata', onLoad, true);
    window.addEventListener('resize', adjustRowHeights);
    const raf = requestAnimationFrame(adjustRowHeights);
    return () => {
      document.removeEventListener('load', onLoad, true);
      document.removeEventListener('loadedmetadata', onLoad, true);
      window.removeEventListener('resize', adjustRowHeights);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <motion.div
      className="wim-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-header-theme="light"
      style={{ background: BLACK, color: WHITE, minHeight: 'var(--vh-stable)' }}
    >
      <section data-header-theme="light" style={{ position: 'relative', overflow: 'hidden', background: BLACK, color: WHITE }}>
        <div style={{ minHeight: 'calc(var(--vh-stable) * 0.42)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: 'var(--spacing-lg)', padding: 'var(--spacing-md) var(--spacing-md) var(--spacing-sm)', position: 'relative', zIndex: 1 }}>
          <h1 className="project-hero__title" style={{ marginBottom: 'auto' }}>
            <div style={{ overflow: 'hidden', paddingBottom: '0.1em' }}>
              <DecryptText as="span" text="Vozey" trigger="mount" delay={200} duration={900} />
            </div>
          </h1>
        </div>
      </section>

      <section style={{ padding: 'var(--spacing-md) 10px var(--spacing-xxl)' }}>
        <div style={{ height: 1, background: 'var(--color-border)', marginLeft: -10, marginRight: -10 }} />
        <div>
          <div className="small-text" style={{ marginTop: 'var(--spacing-sm)', marginBottom: 20 }}>
            <span style={{ fontWeight: 'var(--font-mono-weight-bold)' }}>VOZEY</span>
          </div>
          <div className="wim-rows">
            {VOZEY_IMAGES.reduce((rows, img, idx) => {
              const rowIndex = Math.floor(idx / 2);
              if (!rows[rowIndex]) rows[rowIndex] = [];
              rows[rowIndex].push(img);
              return rows;
            }, []).map((row, rIdx) => {
              const single = row.length === 1;
              const rowClass = single ? 'wim-row wim-row--single' : (rIdx % 2 === 0 ? 'wim-row wim-row--left' : 'wim-row wim-row--right');
              return (
                <div key={`row-${rIdx}`} className={rowClass}>
                  {row.map((image) => {
                    const isLoaded = !!loadedBySrc[image.src];
                    const isVideo = /\.mp4$/i.test(image.src);
                    const markLoaded = () => {
                      setLoadedBySrc((prev) => {
                        if (prev[image.src]) return prev;
                        return { ...prev, [image.src]: true };
                      });
                    };
                    return (
                      <motion.div
                        key={image.src}
                        className="wim-card"
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-10%' }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      >
                        <div className={`wim-frame${isLoaded ? ' wim-frame--loaded' : ' wim-frame--loading'}`}>
                          <div className="wim-skeleton" aria-hidden="true" />
                          {isVideo ? (
                            <video
                              className="wim-img"
                              src={image.src}
                              aria-label={image.alt}
                              autoPlay
                              muted
                              loop
                              playsInline
                              onLoadedData={markLoaded}
                              onError={(ev) => {
                                const card = ev.currentTarget.closest('.wim-card');
                                if (card) card.style.display = 'none';
                              }}
                            />
                          ) : (
                            <img
                              className="wim-img"
                              src={image.src}
                              alt={image.alt}
                              loading="lazy"
                              decoding="async"
                              onLoad={markLoaded}
                              onError={(ev) => {
                                const card = ev.currentTarget.closest('.wim-card');
                                if (card) card.style.display = 'none';
                              }}
                            />
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <ProjectNarrative eyebrow="VOZEY" meta={VOZEY_NARRATIVE.meta} sections={VOZEY_NARRATIVE.sections} ctaHref="https://vozey.co" ctaLabel="Visit Vozey" />
    </motion.div>
  );
};

export default VozeyProject;
