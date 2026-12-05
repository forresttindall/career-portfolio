import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from '@phosphor-icons/react';
import DecryptText from './DecryptText';
import CursorTag from './CursorTag';
import LazyVideo from './LazyVideo';

// End-of-case-study block: a big "Next project" card so readers keep going instead of leaving.
// Ported from the Creationbase site, without its shop card: the next project's lead and side media fill
// the row instead, as on its homepage card. The order follows the homepage case-study list and loops;
// case studies outside that list (Wim, Continuity…) lead to its start.

const DIVIDER = '1px solid var(--color-border)';

const Media = ({ src, alt, poster }) => (
  /\.mp4$/i.test(src)
    ? <LazyVideo src={src} poster={poster} alt={alt} className="home-project-layer__image" />
    : <img src={src} alt={alt} loading="lazy" decoding="async" className="home-project-layer__image" />
);

const NextProject = ({ projects, currentId, pathFor, cursorEnabled }) => {
  const navigate = useNavigate();
  if (!projects?.length) return null;
  const i = projects.findIndex((p) => p.id === currentId);
  const nextIndex = (i + 1) % projects.length; // -1 (not in the list) wraps to the first project
  const next = projects[nextIndex];
  const href = pathFor(next.id);
  const name = next.titleLines.join(' ');

  const go = (e) => {
    e.preventDefault();
    navigate(href);
  };

  return (
    <section
      className="next-project"
      aria-label="Next project"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text)', padding: 'var(--spacing-xxl) 10px clamp(4rem, 9vw, 8rem)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-md)', padding: '0 calc(var(--spacing-md) - 10px) var(--spacing-sm)', borderBottom: DIVIDER, marginBottom: 10 }}>
        <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0 }}>
          <DecryptText as="span" text="NEXT PROJECT" trigger="inView" duration={800} />
        </h2>
        <span className="small-text" style={{ color: 'var(--color-text-dim)' }}>
          {`${String(nextIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`}
        </span>
      </div>

      <motion.a href={href} onClick={go} className="next-project__card" whileHover="hover">
        <div className="next-project__media">
          <div className="next-project__main">
            <Media src={next.primaryImage} alt={next.primaryAlt} />
          </div>
          <div className="next-project__side">
            {next.secondaryVideo
              ? <Media src={next.secondaryVideo} alt={next.secondaryAlt} poster={next.secondaryImage} />
              : <Media src={next.secondaryImage} alt={next.secondaryAlt} />}
          </div>
          {cursorEnabled ? (
            <motion.div className="home-project-layer__media-overlay" variants={{ hover: { opacity: 1 } }}>
              <CursorTag label="View" within=".next-project__media" />
            </motion.div>
          ) : (
            <span className="home-project-layer__view-chip next-project__chip">
              View
              <ArrowUpRight size={14} weight="thin" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="next-project__label">
          <span className="next-project__name">{name}</span>
          <span className="small-text" style={{ color: 'var(--color-text-dim)' }}>{next.scope}</span>
        </div>
      </motion.a>
    </section>
  );
};

export default NextProject;
