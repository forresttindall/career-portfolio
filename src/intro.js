import { useEffect, useState } from 'react';

// The homepage load intro (IntroLoader) and everything that should wait for it, chiefly the decrypt
// animations, share this gate. Decided once, when the app first loads:
// plays only when the first page is the homepage, once per browser session, and never for people who
// prefer reduced motion.

const SEEN_KEY = 'ft-intro-seen';

// Screenshot and mockup tools (ls.graphics, link previews, crawlers) load the page in a fresh browser every
// time, so they would always capture the dark typing screen, and the intro's scroll lock breaks long-scroll
// captures. Skip it for anything automated: driven browsers report navigator.webdriver, headless Chrome says
// so in its user agent, and crawlers name themselves.
const BOT_UA = /headless|bot|crawl|spider|slurp|preview|screenshot|puppeteer|playwright|phantom|lighthouse|chrome-lighthouse|prerender|render|capture|facebookexternalhit|embedly|whatsapp|telegram|discord|slack/i;
export const isAutomated = () => {
  try {
    if (navigator.webdriver) return true;
    return BOT_UA.test(navigator.userAgent || '');
  } catch {
    return false;
  }
};

const decide = () => {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname !== '/') return false;
  const params = new URLSearchParams(window.location.search);
  // ?nointro: a clean page for any capture tool that slips past the check below.
  if (params.has('nointro')) return false;
  // /?intro always replays the intro (ignores the once-per-session rule), for previewing it.
  if (params.has('intro')) return true;
  if (isAutomated()) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    if (window.sessionStorage.getItem(SEEN_KEY)) return false;
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Storage blocked: still play once for this page load.
  }
  return true;
};

let active = decide();
const listeners = new Set();

export const introActive = () => active;

export const finishIntro = () => {
  if (!active) return;
  active = false;
  listeners.forEach((fn) => fn());
  listeners.clear();
};

// true once the intro is over (or never played). Components wait on this before animating.
export const useIntroDone = () => {
  const [done, setDone] = useState(!active);
  useEffect(() => {
    if (!active) {
      setDone(true);
      return undefined;
    }
    const fn = () => setDone(true);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return done;
};

// Tag the page for screenshot tools, so scroll-driven effects can show their finished state and the
// floating controls stay out of the shot.
// Performance testers (Lighthouse / PageSpeed Insights, GTmetrix, WebPageTest and similar) are automated too and skip the intro, but they
// must see the page exactly as a visitor loads it: capture prep eagerly loads, decodes and scrolls through every
// image and video, which would be measured as the site's own load.
const AUDIT_UA = /lighthouse|pagespeed|gtmetrix|webpagetest|ptst|speedcurve|calibre|debugbear/i;
export const CAPTURE = typeof document !== 'undefined' && isAutomated()
  && !AUDIT_UA.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
if (CAPTURE) document.documentElement.classList.add('is-capture');
