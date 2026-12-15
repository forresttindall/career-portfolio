import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, usePresence, useReducedMotion } from 'framer-motion';

// The open menu and the nav pill as one connected shape. The menu card sits right on top of the pill,
// touching it, and keeps its own corners (10px). The pill keeps its bottom half exactly; from its
// midpoint up, its round corners turn into inside curves of the same radius that sweep out into the
// card's bottom edge. Drawn as one SVG path (fill + 1px outline), so there are no seams.
//
// Motion: the card rises out of the pill and widens on a spring, and the pill's top corners morph from
// outside curves to inside curves as it rises. Closing runs it back: the card sinks in and the corners
// round off again, so the blob ends exactly on the pill's own shape, then hands back to the pill's glass.
//
// Fixed to the viewport (z 398): above the scrim, below the menu links and the pill's logo and label.

const PILL_SELECTOR = '.site-nav__menu-button';
const HEADER_SELECTOR = '.site-header';
const CARD_RADIUS = 10; // same as the menu grid's own radius
const PILL_RADIUS = 32; // same as .site-nav__menu-button (capped at half the pill's height)
const MORPH_HEIGHT = 48; // card height over which the pill's top corners go from outside to inside curves
const ARC = 0.5523; // cubic-bezier handle length for a quarter circle

const rectOf = (el) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

const pillRadius = (pill) => Math.min(PILL_RADIUS, pill.height / 2, pill.width / 2);

// k = -1: the pill's own outside corner. k = 1: an inside corner of the same radius. In between, the
// corner's end slides along the pill's top line, so the morph is continuous.
const outline = (pill, cardHeight, cardWidth, k) => {
  const pt = pill.top;
  const pb = pill.top + pill.height;
  const pl = pill.left;
  const pr = pill.left + pill.width;
  const cx = pl + pill.width / 2;
  const PR = pillRadius(pill);
  const reach = Math.max(0, k) * PR; // how far the inside curves reach past the pill's sides
  const width = Math.max(cardWidth, pill.width + 2 * (reach + CARD_RADIUS) + 2);
  const x0 = cx - width / 2;
  const x1 = cx + width / 2;
  const y0 = pt - cardHeight;
  const R = Math.max(0, Math.min(CARD_RADIUS, cardHeight / 2));
  const mid = pt + PR; // the pill's midpoint: where its sides start to turn
  const end = k * PR; // corner end, relative to the pill's side, along its top line
  const handle = k * PR * (1 - ARC);
  if (cardHeight < 0.5) {
    // No card yet: the pill alone, its top edge straight across between the two corners.
    return [
      `M ${pr} ${mid}`,
      `C ${pr} ${mid - ARC * PR} ${pr + handle} ${pt} ${pr + end} ${pt}`,
      `H ${pl - end}`,
      `C ${pl - handle} ${pt} ${pl} ${mid - ARC * PR} ${pl} ${mid}`,
      `V ${pb - PR}`,
      `A ${PR} ${PR} 0 0 0 ${pl + PR} ${pb}`,
      `H ${pr - PR}`,
      `A ${PR} ${PR} 0 0 0 ${pr} ${pb - PR}`,
      'Z',
    ].join(' ');
  }
  return [
    `M ${x0 + R} ${y0}`,
    `H ${x1 - R}`,
    `A ${R} ${R} 0 0 1 ${x1} ${y0 + R}`,
    `V ${pt - R}`,
    `A ${R} ${R} 0 0 1 ${x1 - R} ${pt}`,
    // card's bottom edge to the right corner, down the corner to the pill's midpoint
    `H ${pr + end}`,
    `C ${pr + handle} ${pt} ${pr} ${mid - ARC * PR} ${pr} ${mid}`,
    // the pill's bottom half, exactly as it is
    `V ${pb - PR}`,
    `A ${PR} ${PR} 0 0 1 ${pr - PR} ${pb}`,
    `H ${pl + PR}`,
    `A ${PR} ${PR} 0 0 1 ${pl} ${pb - PR}`,
    `V ${mid}`,
    // up the left corner onto the card's bottom edge
    `C ${pl} ${mid - ARC * PR} ${pl - handle} ${pt} ${pl - end} ${pt}`,
    `H ${x0 + R}`,
    `A ${R} ${R} 0 0 1 ${x0} ${pt - R}`,
    `V ${y0 + R}`,
    `A ${R} ${R} 0 0 1 ${x0 + R} ${y0}`,
    'Z',
  ].join(' ');
};

const setPillHidden = (hidden) => {
  const header = document.querySelector(HEADER_SELECTOR);
  if (header) header.dataset.menuBlob = hidden ? 'true' : 'false';
};

const MenuBlob = ({ targetRef }) => {
  const reduce = useReducedMotion();
  const [isPresent, safeToRemove] = usePresence();
  const pathRef = useRef(null);
  const boxes = useRef(null);
  const h = useMotionValue(0);
  const w = useMotionValue(0);
  const opacity = useMotionValue(1);
  // Bumped once the first measurement lands, so the animation effect below runs with real sizes.
  const [ready, setReady] = useState(0);

  const draw = () => {
    const b = boxes.current;
    const path = pathRef.current;
    if (!b || !path) return;
    const height = h.get();
    const k = Math.min(1, height / MORPH_HEIGHT) * 2 - 1;
    path.setAttribute('d', outline(b.pill, height, w.get(), k));
  };

  // Measure before the first paint, draw the closed shape (exactly the pill), and hide the pill's glass in
  // the same frame, so the swap can't flicker.
  useLayoutEffect(() => {
    let retry = 0;
    const measure = () => {
      const pill = rectOf(document.querySelector(PILL_SELECTOR));
      const grid = rectOf(targetRef.current);
      if (!pill || !grid) return false;
      const first = !boxes.current;
      boxes.current = { pill, grid };
      if (w.get() === 0) w.set(pill.width);
      draw();
      if (first) {
        // Only hide the pill's glass once there's a shape to stand in for it.
        setPillHidden(true);
        setReady((n) => n + 1);
      }
      return true;
    };
    // If the menu grid isn't mounted yet, try again next frame (never leave the pill hidden with no shape).
    if (!measure()) retry = requestAnimationFrame(function again() { if (!measure()) retry = requestAnimationFrame(again); });
    const unsubH = h.on('change', draw);
    const unsubW = w.on('change', draw);
    const ro = new ResizeObserver(measure);
    if (targetRef.current) ro.observe(targetRef.current);
    window.addEventListener('resize', measure);
    const scroller = targetRef.current?.closest('.mobile-nav-layer');
    scroller?.addEventListener('scroll', measure, { passive: true });
    return () => {
      cancelAnimationFrame(retry);
      unsubH();
      unsubW();
      ro.disconnect();
      window.removeEventListener('resize', measure);
      scroller?.removeEventListener('scroll', measure);
      boxes.current = null; // so a re-run (React StrictMode) measures, hides the glass and animates again
      setPillHidden(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const b = boxes.current;
    if (!b) return undefined;
    const { pill, grid } = b;
    if (isPresent) {
      // The card runs from the menu grid's top down to the pill's top, so the two touch.
      const height = Math.max(0, pill.top - grid.top);
      if (reduce) {
        h.set(height);
        w.set(grid.width);
        return undefined;
      }
      const a = animate(h, height, { type: 'spring', stiffness: 300, damping: 30 });
      const c = animate(w, grid.width, { type: 'spring', stiffness: 260, damping: 26, delay: 0.04 });
      return () => { a.stop(); c.stop(); };
    }
    // Close: sink back to exactly the pill, give the pill its glass back, then fade the blob out over it.
    const finish = () => {
      setPillHidden(false);
      // Same length as the glass's fade-in (.site-nav__menu-button transition), so the two crossfade.
      const f = animate(opacity, 0, { duration: reduce ? 0 : 0.25, ease: 'easeInOut' });
      f.then(() => safeToRemove?.());
      return f;
    };
    if (reduce) {
      h.set(0);
      w.set(pill.width);
      finish();
      return undefined;
    }
    let f;
    // A fixed-length ease, not a spring: a spring's slow tail leaves the pill slightly widened at the end.
    const ease = [0.4, 0, 0.2, 1];
    const a = animate(w, pill.width, { duration: 0.3, ease });
    const c = animate(h, 0, { duration: 0.32, ease });
    c.then(() => { f = finish(); });
    return () => { a.stop(); c.stop(); f?.stop(); };
  }, [isPresent, reduce, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.svg className="menu-blob" aria-hidden="true" focusable="false" style={{ opacity }}>
      <path ref={pathRef} className="menu-blob__shape" />
    </motion.svg>
  );
};

export default MenuBlob;
