import { CAPTURE } from './intro';

// Mockup tools (ls.graphics) load the page in a fresh automated browser and either take one full-page shot
// or record a long-scroll video. Anything that waits for scroll (lazy images, LazyVideo, whileInView reveals)
// can come out blank or pop in mid-recording. For them only: load images eagerly, make one quick pass down the
// page to fire every once-only reveal, and return to the top before the tool starts. Real visitors never run this.
//
// Per-frame work (framer-motion, scroll-linked effects) is left running on purpose: a long-scroll video needs
// the page to keep responding to the tool's scrolling.

const STEP_MS = 70;

// Chrome drops the decoded pixels of async-decoded images far off screen, and a shot rendered beyond the
// window then paints them blank. Load every image now, decode it synchronously, and keep it decoded.
const settleImages = () => {
  document.querySelectorAll('img').forEach((img) => {
    if (img.loading === 'lazy') img.loading = 'eager';
    img.decoding = 'sync';
    img.decode?.().catch(() => {});
  });
};

const pass = () => {
  settleImages();
  const root = document.scrollingElement || document.documentElement;
  const step = Math.max(300, Math.round(window.innerHeight * 0.75));
  let y = 0;
  const tick = () => {
    y += step;
    root.scrollTop = y;
    if (y < root.scrollHeight - window.innerHeight) {
      window.setTimeout(tick, STEP_MS);
    } else {
      // Linger at the bottom for the footer's reveal, then back to the top for the capture.
      window.setTimeout(() => { root.scrollTop = 0; settleImages(); }, 250);
    }
  };
  tick();
};

if (CAPTURE && typeof window !== 'undefined') {
  const start = () => window.setTimeout(pass, 400); // let React mount and lay out first
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
