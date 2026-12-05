import { useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect } from 'react';
import { motion, AnimatePresence, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { ArrowUpRight, CopySimple, GithubLogo } from '@phosphor-icons/react';
import { useLocation, useNavigate } from 'react-router-dom';
import BoiseAnalogClubProject from './components/BoiseAnalogClubProject';
import KnwnLocalProject from './components/KnwnLocalProject';
import Contact from './components/Contact';
import RicochetProject from './components/RicochetProject';
import MicronProject from './components/MicronProject';
import PhotographyProject from './components/PhotographyProject';
import Playground from './components/Playground';
import WimProject from './components/WimProject';
import ContinuityProject from './components/ContinuityProject';
import VozeyProject from './components/VozeyProject';
import CreationbaseProject from './components/CreationbaseProject';
import DecryptText from './components/DecryptText';
import TechIcon from './components/TechIcon';
import Schema from './components/Schema';
import LazyVideo from './components/LazyVideo';
import ServiceColumnList from './components/ServiceColumns';
import GrainBackdrop from './components/GrainBackdrop';
import CursorTag from './components/CursorTag';
import CursorHint from './components/CursorHint';
import IntroLoader from './components/IntroLoader';
import { CAPTURE } from './intro';
import { Analytics } from '@vercel/analytics/react';

const UI_LIGHT = 'var(--color-text)';
const UI_DARK = 'var(--color-bg)';
const HOME_SECTION_DIVIDER = '1px solid var(--color-border)';
const TECH_STACK = [
  'Figma',
  'Framer',
  'Trae',
  'Claude',
  'Adobe',
  'Affinity',
  'React',
  'Next.js',
  'Sanity',
  'Node',
  'Vite',
  'Bun',
  'Framer Motion',
  'Vercel',
  'TypeScript',
  'Tailwind',
  'Three.js',
  'Electron',
  'Firebase',
  'Stripe',
];
const HOME_HERO_TITLE_LINES = [
  'Senior UI/UX designer',
  'engineering interfaces and systems.',
];
// On phones the two lines wrap; size the title so the widest of these wrapped lines fills the column.
const HOME_HERO_TITLE_MOBILE_LINES = ['Senior UI/UX', 'designer', 'engineering', 'interfaces', 'and systems.'];
const HOME_HERO_MOBILE_MAX_WIDTH = 639;
const HERO_AVAILABILITY = {
  label: 'Available',
  color: '#5FE37C',
};
const INDEX01_PROJECTS = [
  {
    id: 'creationbase',
    titleLines: ['Creationbase'],
    scope: 'Scope(Brand Identity, UI/UX, Creative Direction)',
    primaryImage: '/images/MacBook%20Pro(1).mp4',
    primaryAlt: 'Creationbase website on a MacBook Pro',
    secondaryVideo: '/images/creationbase%20project/2.mp4',
    secondaryImage: '/images/creationbase%20logo%20new%20png.webp',
    secondaryAlt: 'Creationbase animated logo',
    secondaryFallbackImage: '/images/creationbase%20logo%20new%20png.webp',
    sideOffset: 'clamp(3rem, 8vw, 6rem)',
  },
  {
    id: 'photography',
    titleLines: ['Photography', 'Portfolio'],
    scope: 'Scope(UI/UX Design, Web Design, Development)',
    primaryImage: '/images/MacBook%20Pro%20PROLED(7).mp4',
    primaryAlt: 'Photography portfolio website on a MacBook Pro',
    secondaryImage: '/images/2.webp',
    secondaryAlt: 'Photography portfolio website layout',
    secondaryFallbackImage: '/images/3.webp',
    sideOffset: 'clamp(3rem, 8vw, 6rem)',
  },
  {
    id: 'bac',
    titleLines: ['Boise', 'Analog Club'],
    scope: 'Scope(Brand, Website, Campaign Assets)',
    primaryImage: '/images/MacBook%20Pro.mp4',
    primaryAlt: 'Boise Analog Club website on a MacBook Pro',
    secondaryImage: '/images/analog%20new%20mobile.webp',
    secondaryAlt: 'Boise Analog Club mobile website mockup',
    secondaryFallbackImage: '/images/bac%20july%202026.webp',
    sideOffset: 'clamp(3rem, 8vw, 6rem)',
  },
  {
    id: 'knwnlocal',
    titleLines: ['KnwnLocal'],
    scope: 'Scope(UI/UX Design, Development)',
    primaryImage: '/images/iPhone%20-%20Air%20-%20Scene%20-%2009%20-%20packshot.mp4',
    primaryAlt: 'KnwnLocal website on an iPhone',
    secondaryImage: '/images/knwnlocal%202.webp',
    secondaryAlt: 'KnwnLocal CMS and editing workflow screenshot',
    secondaryFallbackImage: '/images/knwnlocal%20mockup.webp',
    sideOffset: 'clamp(3rem, 8vw, 6rem)',
  },
  {
    id: 'vozey',
    titleLines: ['Vozey'],
    scope: 'Scope(Product UI/UX, Design System, Prototyping)',
    primaryImage: '/images/iPad%20Pro%20on%20Stones.mp4',
    primaryAlt: 'Vozey podcast production website on an iPad Pro',
    secondaryImage: '/images/Vozey/vozey-2-copy.webp',
    secondaryAlt: 'Vozey product screens',
    secondaryFallbackImage: '/images/Vozey/vozey-2.webp',
    sideOffset: 'clamp(2rem, 7vw, 5rem)',
  },
];

const SiteFooter = ({
  onContactClick,
}) => {
  const [emailCopied, setEmailCopied] = useState(false);
  const shuffledFooterImages = useMemo(() => {
    const arr = [...FOOTER_CAROUSEL_IMAGES];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }, []);
  const footerImageMarqueeDuration = useMemo(() => {
    const seconds = Math.max(34, shuffledFooterImages.length * 2);
    return `${seconds}s`;
  }, [shuffledFooterImages.length]);
  const copyEmailAddress = async () => {
    const email = 'Forrest@creationbase.io';
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <motion.section
      data-header-theme="light"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      style={{ position: 'relative', overflow: 'hidden', background: UI_DARK }}
    >
      <GrainBackdrop rotation={20} speed={1} fadeTop />
      <div className="footer-shell" style={{ padding: 'var(--spacing-md) var(--spacing-md) var(--spacing-xxl)', minHeight: 'calc(var(--vh-stable) * 0.8)', position: 'relative', zIndex: 1 }}>
        <div className="footer-top">
          <div className="footer-cta">
            <div>
              <h2 className="section-title" style={{ fontWeight: 400, marginBottom: 0, fontSize: 'clamp(22px, 9vw, 72px)' }}>Let&apos;s Work<br />Together</h2>
              <div className="footer-cta__actions">
                <button type="button" className="newsletter-button footer-cta__primary" onClick={onContactClick}>
                  Contact Form
                </button>
                <button type="button" className="newsletter-button newsletter-button--outline footer-cta__secondary" onClick={copyEmailAddress}>
                  <CopySimple size={14} weight="regular" aria-hidden="true" />
                  {emailCopied ? 'Email Copied' : 'Copy Email Address'}
                </button>
                <a
                  className="newsletter-button newsletter-button--outline footer-cta__secondary"
                  href="https://github.com/forresttindall"
                  target="_blank"
                  rel="noreferrer"
                >
                  <GithubLogo size={14} weight="regular" aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>
          </div>
          <div className="footer-links-column">
            <p className="small-text" style={{ marginBottom: 'var(--spacing-md)', fontWeight: 'var(--font-mono-weight-bold)' }}>LINKS</p>
            <ul className="small-text footer-links-list">
              <li><a href="/contact" onClick={(ev) => { ev.preventDefault(); onContactClick(); }}>CONTACT FORM</a></li>
              <li><a href="https://instagram.com/creationbase.io" target="_blank" rel="noreferrer">INSTAGRAM</a></li>
              <li><a href="https://www.linkedin.com/company/creationbaseio/" target="_blank" rel="noreferrer">LINKEDIN</a></li>
              <li><a href="https://github.com/forresttindall" target="_blank" rel="noreferrer">GITHUB</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-marquee footer-marquee--text full-bleed">
          <div className="footer-marquee__track footer-marquee__track--reverse">
            {[...Array(20)].map((_, index) => (
              <span key={index} className="footer-marquee__text-item small-text">
                <span data-boast>FORREST TINDALL</span> •
              </span>
            ))}
          </div>
        </div>

        <div className="footer-marquee footer-marquee--images full-bleed">
          <div className="footer-marquee__track" style={{ '--footer-marquee-duration': footerImageMarqueeDuration }}>
            {[...shuffledFooterImages, ...shuffledFooterImages].map((item, index) => (
              <div key={`${item.src}-${index}`} className="footer-carousel-card">
                <img src={item.src} alt={item.alt} className="footer-carousel-card__image" loading="lazy" />
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '0', borderTop: HOME_SECTION_DIVIDER, paddingTop: '10px' }} className="flex">
          <p className="small-text" style={{ flex: 1 }}>© 2026 FORREST TINDALL</p>
          <p className="small-text" style={{ textAlign: 'right' }}>
            DESIGNED & CODED IN BOISE, ID
          </p>
        </div>
      </div>
    </motion.section>
  );
};

const projects = [
  {
    title: "Creationbase",
    category: "Brand Identity + UI/UX + Creative Direction",
    image: "/images/MacBook%20Pro(1).mp4",
    poster: "/images/creationbase%20project/1-dark.webp",
    description: "Strategic creation consultancy — www.creationbase.io",
    year: "2026"
  },
  {
    title: "Vozey",
    category: "UI/UX + Product Design",
    image: "/images/iPad%20Pro%20on%20Stones.mp4",
    poster: "/images/vozey-ipad.webp",
    description: "Website design for an on-demand podcast production service",
    year: "2026"
  },
  {
    title: "KnwnLocal",
    category: "UI/UX + Product Design",
    image: "/images/iPhone%20-%20Air%20-%20Scene%20-%2009%20-%20packshot.mp4",
    poster: "/images/knwnlocal%20mockup.webp",
    description: "Marketing site design and content workflow interface",
    year: "2026"
  },
  {
    title: "Wim Software",
    category: "UI/UX Design",
    image: "/images/wim software.webp",
    description: "website design and prototyping",
    year: "2026"
  },
  {
    title: "Amore",
    category: "UI/UX + Product Design",
    image: "/images/MacBook%20Pro%20PROLED(7).mp4",
    poster: "/images/1.webp",
    description: "Restaurant website design and prototyping in Figma",
    year: "2025"
  },
  {
    title: "Clearfeed",
    category: "UI/UX + Product Design",
    image: "/images/clearfeed.png",
    description: "Desktop application design and product workflows in Figma",
    year: "2025"
  },
];

const graphicDesign = [
  {
    title: "Foundway",
    category: "Brand Identity",
    image: "/images/foundway.webp",
    description: "Brand Identity System",
    year: "2026"
  },
  {
    title: "Alias Zine",
    category: "Brand Identity",
    image: "/images/analogix.mp4",
    poster: "/images/analogix-poster.webp",
    description: "Logo Design, Animation Design",
    year: "2025"
  },
  {
    title: "Continuity",
    category: "Brand Identity",
    image: "/images/continuity/TSHIRT MOCKUP.webp",
    description: "Promotional Poster Design",
    year: "2025"
  },
  {
    title: "Fathom",
    category: "Brand Identity",
    image: "/images/fathom.mp4",
    poster: "/images/fathom-poster.webp",
    description: "Logo Design, Animation Design",
    year: "2026"
  },
  {
    title: "Continuity",
    category: "Brand Identity",
    image: "/images/continuity.mp4",
    poster: "/images/continuity-poster.webp",
    description: "Logo Design, Animation Design",
    year: "2025"
  },
  {
    title: "Epiphany Coffee Co",
    category: "Brand Identity",
    image: "/images/bag brand mockup 3.png",
    description: "Coffee packaging and label design",
    year: "2026"
  }
];

const testimonials = [
  {
    name: "Lori Tindall",
    image: "/images/lori.webp",
    stars: "★★★★★",
    headline: "FIVE STARS!!!",
    text: "I put off rebranding my business and building out a new website because I just didn't have the time or inclination to do it all myself. Working with Forrest was easy and fun because he was able to draw information out of me that helped make the design and layout reflect my values. He also built elements into my website that gets it ranked higher in search engines and it gets noticed."
  },
  {
    name: "Jackie Beauchaine",
    image: "/images/jackie.webp",
    stars: "★★★★★",
    headline: "I couldn't be happier!",
    text: "Forrest did a fantastic job on my website. It's now ranking higher on Google and bringing in more business. He gave my site the professional look I always wanted!"
  },
  {
    name: "Nathan Warner",
    role: "CCO, Vozey",
    image: "/images/nathan.webp",
    stars: "★★★★★",
    headline: "A wonderful person to work with",
    text: "Forrest was a huge help in getting us started with a basic landing page for Vozey. He was able to take the brand direction we created and put together something sleek and modern that appeals to our target audience. Not only that but he is a wonderful person to work with."
  }
];

// What sets me apart: expanding columns (ServiceColumnList), each opening to the why and a few tags.
const DIFFERENCES = [
  {
    title: 'Design + code',
    text: 'I design it and I build it, so nothing gets lost between the Figma file and production. What you approve is what ships.',
    tags: ['Figma', 'React', 'No handoff'],
  },
  {
    title: 'Brand to product',
    text: 'Identity, website, and product UI from the same hands, so the brand and the interface say the same thing.',
    tags: ['Brand', 'UI/UX', 'Design systems'],
  },
  {
    title: 'A point of view',
    text: 'I would rather make something memorable than something safe. Every project starts from a clear idea, never a template.',
    tags: ['Original work', 'No templates', 'Opinionated'],
  },
  {
    title: 'Founder mindset',
    text: 'I run my own studio and launch my own products, so I think about what it takes to ship something and get it noticed.',
    tags: ['Creationbase', 'Shipping', 'Product thinking'],
  },
  {
    title: 'Easy to work with',
    text: 'Clear scope, honest timelines, and direct communication. You talk to the person doing the work.',
    tags: ['Direct access', 'Clear scope', 'Fast replies'],
  },
];

const WORK_HISTORY = [
  { year: '2026', company: 'Likuid Studios', role: 'Design Engineer', current: true },
  { year: '2026', company: 'MOX Collective', role: 'Senior UI/UX Designer', current: true },
  { year: '2022', company: 'Creationbase', role: 'Creative Director', current: true },
  { year: '2026', company: 'Foundway', role: 'Senior Designer' },
  { year: '2026', company: 'Electric Fun', role: 'UI/UX Designer' },
  { year: '2025', company: 'Superbase', role: 'UI/UX Designer' },

];

const FOOTER_CAROUSEL_IMAGES = [
  { src: '/images/ricochet mockup.webp', alt: 'Ricochet footer carousel image' },
  { src: '/images/amore mockup.webp', alt: 'Amore footer carousel image' },
  { src: '/images/clearfeed.webp', alt: 'Clearfeed footer carousel image' },
  { src: '/images/gif.webp', alt: 'Brand design footer carousel image' },
  { src: '/images/bac gen x soft club.webp', alt: 'Boise Analog footer carousel image' },
  { src: '/images/device-1.webp', alt: 'Playground footer carousel image' },
  { src: '/images/pilot micro new.webp', alt: 'Art print footer carousel image' },
  { src: '/images/knwnlocal.webp', alt: 'KnwnLocal footer carousel image' },
  { src: '/images/knwnlocal%202.webp', alt: 'KnwnLocal footer carousel image' },
  { src: '/images/continuity/screens.webp', alt: 'Continuity screens footer carousel image' },
  { src: '/images/continuity/app.webp', alt: 'Continuity app footer carousel image' },
  { src: '/images/continuity/continuity%20logo.webp', alt: 'Continuity logo footer carousel image' },
  { src: '/images/continuity/TSHIRT%20MOCKUP.webp', alt: 'Continuity t-shirt mockup footer carousel image' },
  { src: '/images/continuity/Cotton%20Totebag%20Mockup.webp', alt: 'Continuity totebag mockup footer carousel image' },
  { src: '/images/wim software.webp', alt: 'WIM software mockup footer carousel image' },
  { src: '/images/wim typemark.webp', alt: 'WIM typemark footer carousel image' },
  { src: '/images/wim logomark.webp', alt: 'WIM logomark footer carousel image' },
  { src: '/images/wim safety shirt.webp', alt: 'WIM safety shirt mockup footer carousel image' },
  { src: '/images/wim truck mockup.webp', alt: 'WIM truck mockup footer carousel image' },
  { src: '/images/wim HAT MOCKUP.webp', alt: 'WIM hat mockup footer carousel image' },
  { src: '/images/creationbase%20website%20consultancy.webp', alt: 'Creationbase website consultancy footer carousel image' },
  { src: '/images/Creationbase%20T-shirt%20Mockup.webp', alt: 'Creationbase t-shirt mockup footer carousel image' },
  { src: '/images/creationbase%20A-Board%20Mockup.webp', alt: 'Creationbase A-Board mockup footer carousel image' },
  { src: '/images/creationbase%20consultacy%20mockup%202.webp', alt: 'Creationbase studio display footer carousel image' },
  { src: '/images/creationbase%20project/1.webp', alt: 'Creationbase website mockup footer carousel image' },
  { src: '/images/creationbase%20project/1-dark.webp', alt: 'Creationbase dark mode website mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-4.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-5.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-6.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-7.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-9.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-10.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/creationbase%20project/mockup-11.webp', alt: 'Creationbase MacBook Pro mockup footer carousel image' },
  { src: '/images/epiphany%20coffee%20bag.webp', alt: 'Epiphany Coffee Co bag packaging footer carousel image' },
  { src: '/images/foundway%20logo.webp', alt: 'Foundway logo footer carousel image' },
];

const ProjectModal = ({ project, onClose }) => {
  if (!project) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--spacing-md)',
        cursor: 'zoom-out'
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={onClose}
        style={{
          width: '100%',
          maxWidth: '1200px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'zoom-out',
          position: 'relative'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-46px',
            right: 0,
            padding: 4,
            background: 'rgba(0, 0, 0, 0.55)',
            borderRadius: 12,
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
          }}
        >
          <button 
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--color-border)',
              borderRadius: 10,
              padding: '10px 16px',
              color: UI_LIGHT,
              fontSize: 'calc(var(--fs-xs) + 3px)',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontWeight: 'var(--font-mono-weight)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              backdropFilter: 'blur(30px)',
              WebkitBackdropFilter: 'blur(30px)',
            }}
          >
            Close
          </button>
        </div>
        <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '100%' }}>
            {/\.mp4$/i.test(project.image) ? (
              <video
                src={project.image}
                poster={project.poster}
                aria-label={project.title}
                autoPlay
                muted
                loop
                playsInline
                style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', display: 'block' }}
              />
            ) : (
              <img
                src={project.image}
                alt={project.title}
                style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', display: 'block' }}
              />
            )}
            <div className="home-project-layer__meta" style={{ marginTop: 'var(--spacing-md)', color: UI_LIGHT, padding: 0 }}>
              <div className="home-project-layer__copy">
                <h3
                  className="home-project-layer__inline-title"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 'var(--font-mono-weight-bold)',
                    fontSize: 'var(--fs-sm)',
                    lineHeight: 1.2,
                    color: UI_LIGHT,
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em',
                  }}
                >
                  {`${project.title} •`}
                </h3>
                <div className="home-project-layer__details">
                  <span>{`SCOPE( ${project.category} )`}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const heroTitleRef = useRef(null);
  const [heroTitleEl, setHeroTitleEl] = useState(null);
  const setHeroTitleNode = useCallback((node) => {
    heroTitleRef.current = node;
    setHeroTitleEl(node);
  }, []);
  const lastValidHeroFontSizePxRef = useRef(0);
  const [heroTitleFontSizePx, setHeroTitleFontSizePx] = useState(0);
  const [, setHeaderTheme] = useState(() => {
    if (typeof window === 'undefined' || !window.location) return 'light';
    const p = window.location.pathname;
    if (p === '/') return 'dark';
    return 'light';
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [navLogoSpinTick, setNavLogoSpinTick] = useState(0);

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 700px)');
    setIsMobile(mql.matches);
    const handler = (e) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  
  const location = useLocation();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    if (location.pathname !== '/') {
      return;
    }

    const el = heroTitleRef.current;
    if (!el) return;

    let raf = 0;
    let raf2 = 0;
    let ro = null;
    let timer = 0;
    let timer2 = 0;
    let retryCount = 0;
    let pendingGrow = 0;
    const MAX_RETRIES = 32;
    const GROW_CONFIRM_MS = 220;

    const lastValid = lastValidHeroFontSizePxRef.current;
    if (lastValid > 0 && el.style) {
      el.style.fontSize = `${lastValid}px`;
      setHeroTitleFontSizePx(lastValid);
    }

    const commit = (candidatePx, baseSize) => {
      const maxAllowedPx = Number.isFinite(baseSize) && baseSize > 0
        ? Math.floor(baseSize)
        : Number.MAX_SAFE_INTEGER;
      const capped = Math.min(candidatePx, maxAllowedPx);
      const prevCommitted = lastValidHeroFontSizePxRef.current;
      if (capped > prevCommitted && prevCommitted > 0) {
        const ratio = capped / prevCommitted;
        if (ratio > 1.05) {
          if (pendingGrow && pendingGrow !== capped) {
            if (timer2) window.clearTimeout(timer2);
          }
          if (!pendingGrow || pendingGrow !== capped) {
            pendingGrow = capped;
            timer2 = window.setTimeout(() => {
              pendingGrow = 0;
              timer2 = 0;
              lastValidHeroFontSizePxRef.current = capped;
              setHeroTitleFontSizePx((p) => (p === capped ? p : capped));
            }, GROW_CONFIRM_MS);
          }
          return;
        }
      }
      if (timer2) {
        window.clearTimeout(timer2);
        timer2 = 0;
        pendingGrow = 0;
      }
      lastValidHeroFontSizePxRef.current = capped;
      setHeroTitleFontSizePx((p) => (p === capped ? p : capped));
    };

    const compute = () => {
      const node = heroTitleRef.current;
      if (!node) return;

      const prevInlineSize = node.style.fontSize;
      node.style.fontSize = '';
      const computed = window.getComputedStyle(node);
      const baseSize = Number.parseFloat(computed.fontSize || '0');
      const fontFamily = computed.fontFamily || '';
      const fontWeight = computed.fontWeight || '400';
      const fontStyle = computed.fontStyle || 'normal';
      const fontVariant = computed.fontVariant || 'normal';
      const letterSpacingValue = computed.letterSpacing || '0px';
      const textTransform = computed.textTransform || 'none';
      node.style.fontSize = prevInlineSize;

      const availableWidth = node.clientWidth;
      if (!Number.isFinite(baseSize) || baseSize <= 0 || !availableWidth) {
        if (retryCount < MAX_RETRIES) {
          retryCount += 1;
          scheduleRetry();
        }
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const measureLineAt = (sizePx, line) => {
        ctx.font = `${fontStyle} ${fontVariant} ${fontWeight} ${sizePx}px ${fontFamily}`;
        const t =
          textTransform === 'uppercase'
            ? String(line).toUpperCase()
            : String(line);
        const letterSpacingNum = Number.parseFloat(letterSpacingValue);
        const letterSpacingPx =
          Number.isFinite(letterSpacingNum) && letterSpacingValue.endsWith('em')
            ? letterSpacingNum * sizePx
            : (Number.isFinite(letterSpacingNum) ? letterSpacingNum : 0);
        const measured = ctx.measureText(t).width;
        const extra = Math.max(0, t.length - 1) * letterSpacingPx;
        return measured + extra;
      };

      const mobile = window.innerWidth <= HOME_HERO_MOBILE_MAX_WIDTH;
      const fitLines = mobile ? HOME_HERO_TITLE_MOBILE_LINES : HOME_HERO_TITLE_LINES;
      const fitsAt = (sizePx, safety) => {
        for (let i = 0; i < fitLines.length; i += 1) {
          const w = measureLineAt(sizePx, fitLines[i]);
          if (w > availableWidth * safety) return false;
        }
        return true;
      };

      const safety = mobile ? 0.97 : 0.985;
      const minPx = mobile ? 28 : 72;
      let candidatePx;
      if (fitsAt(baseSize, safety)) {
        let lo = baseSize;
        let hi = Math.ceil(baseSize * 1.8);
        for (let i = 0; i < 20; i += 1) {
          const mid = (lo + hi) / 2;
          if (fitsAt(mid, safety)) {
            lo = mid;
          } else {
            hi = mid;
          }
          if (hi - lo < 0.25) break;
        }
        candidatePx = Math.floor(lo);
      } else {
        let lo = minPx;
        let hi = baseSize;
        for (let i = 0; i < 20; i += 1) {
          const mid = (lo + hi) / 2;
          if (fitsAt(mid, safety)) {
            lo = mid;
          } else {
            hi = mid;
          }
          if (hi - lo < 0.25) break;
        }
        candidatePx = Math.floor(lo);
      }

      const next = Math.max(minPx, candidatePx);
      // Phones fit the wrapped lines to the width, so let the size grow past the CSS fallback size.
      commit(next, mobile ? Number.NaN : baseSize);
      retryCount = 0;
    };

    const schedule = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };

    const scheduleRetry = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };

    const scheduleDoubleRaf = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        raf2 = requestAnimationFrame(() => {
          raf2 = 0;
          compute();
        });
      });
    };

    schedule();
    scheduleDoubleRaf();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleDoubleRaf).catch(() => {});
    }

    timer = window.setTimeout(schedule, 200);

    ro = new ResizeObserver(scheduleDoubleRaf);
    ro.observe(el);
    window.addEventListener('resize', scheduleDoubleRaf);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (raf2) cancelAnimationFrame(raf2);
      if (timer) window.clearTimeout(timer);
      if (timer2) window.clearTimeout(timer2);
      pendingGrow = 0;
      window.removeEventListener('resize', scheduleDoubleRaf);
      if (ro) ro.disconnect();
    };
  }, [location.pathname, heroTitleEl]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    // Capped at the screen and at 1600px: no real window is taller, but a capture tool's stretched one is.
    // Screenshot tools get a typical laptop height at most, so a long-scroll capture keeps the site's proportions.
    const MAX_VH = CAPTURE ? 1000 : 1600;
    const setStableVh = () => {
      const h = Math.min(window.innerHeight, window.screen?.height || Infinity, MAX_VH);
      document.documentElement.style.setProperty('--vh-stable', `${h}px`);
    };
    // Phones: ignore height-only changes (the URL bar showing and hiding), so layouts don't jump on scroll.
    // Desktop: follow a real window resize, capped (see setStableVh). Mockup tools (ls.graphics' long scroll)
    // stretch the window to the whole page height; following that would grow every viewport-sized section
    // with it, which grows the page again, so capture mode keeps the height it loaded with.
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const onResize = () => {
      const w = window.innerWidth;
      if (w !== lastWidth) {
        lastWidth = w;
        setStableVh();
      } else if (!coarse && !CAPTURE) {
        setStableVh();
      }
    };
    setStableVh();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/') return;
    const params = new URLSearchParams(location.search);
    const redirect = params.get('redirect');
    if (!redirect) return;
    navigate(redirect, { replace: true });
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    if (location.pathname !== '/') return;
    const adjustRowHeights = () => {
      const isMobile = window.matchMedia('(max-width: 700px)').matches;
      const rows = Array.from(document.querySelectorAll('.uiux-row'));
      const maxRowH = Math.round(Math.max(260, Math.min(520, window.innerHeight * 0.6)));
      const maxSingleRowH = Math.round(Math.max(340, Math.min(680, window.innerHeight * 0.72)));
      rows.forEach((row) => {
        const frames = Array.from(row.querySelectorAll('.uiux-frame'));
        if (frames.length === 0) return;
        if (isMobile) {
          frames.forEach((frame) => {
            frame.style.height = '';
          });
          return;
        }
        // Media can be an <img> or a looping <video>; both report natural size.
        const imgs = Array.from(row.querySelectorAll('.uiux-frame img, .uiux-frame video'));
        if (frames.length !== imgs.length) return;
        const isSingle = row.classList.contains('uiux-row--single');
        const heights = imgs.map((img, idx) => {
          const frame = frames[idx];
          const w = frame.getBoundingClientRect().width;
          const naturalW = img.naturalWidth || img.videoWidth || w;
          const naturalH = img.naturalHeight || img.videoHeight || w;
          const ratio = naturalH / naturalW;
          return Math.max(0, Math.round(w * ratio));
        });
        const minH = Math.min(...heights);
        const targetH = Math.min(minH, isSingle ? maxSingleRowH : maxRowH);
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
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== '/') {
      setHeaderTheme('light');
      return;
    }

    const parseRgb = (value) => {
      const m =
        value &&
        value.match(/rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
      if (!m) return null;
      const r = Number(m[1]);
      const g = Number(m[2]);
      const b = Number(m[3]);
      const a = m[4] !== undefined ? Number(m[4]) : 1;
      if (![r, g, b, a].every((n) => Number.isFinite(n))) return null;
      return { r, g, b, a };
    };

    const isTransparent = (value) =>
      value === 'transparent' || value === 'rgba(0, 0, 0, 0)' || value === 'rgba(0,0,0,0)';

    const luminance = ({ r, g, b }) => {
      const toLinear = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      const R = toLinear(r);
      const G = toLinear(g);
      const B = toLinear(b);
      return 0.2126 * R + 0.7152 * G + 0.0722 * B;
    };

    const getThemeFromElement = (startEl) => {
      let el = startEl;
      while (el && el !== document.documentElement) {
        if (el.getAttribute) {
          const explicit = el.getAttribute('data-header-theme');
          if (explicit === 'dark' || explicit === 'light') return explicit;
        }
        if (el instanceof Element) {
          const bg = window.getComputedStyle(el).backgroundColor;
          if (bg && !isTransparent(bg)) {
            const rgb = parseRgb(bg);
            if (rgb && rgb.a > 0) return luminance(rgb) < 0.4 ? 'dark' : 'light';
          }
        }
        el = el.parentElement;
      }
      return 'light';
    };

    const sampleBelowHeader = () => {
      if ((window.scrollY || 0) < 8) {
        setHeaderTheme('dark');
        return;
      }
      const x = Math.floor(window.innerWidth / 2);
      const headerEl = document.querySelector('.site-header');
      let y = 2;
      if (headerEl) {
        const rect = headerEl.getBoundingClientRect();
        y = Math.max(2, Math.ceil(rect.bottom + 2));
      }
      const el = document.elementFromPoint(x, y);
      if (!el) return;
      setHeaderTheme(getThemeFromElement(el));
    };

    let raf = 0;
    const schedule = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        sampleBelowHeader();
      });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    setHeaderTheme('dark');
    requestAnimationFrame(() => requestAnimationFrame(sampleBelowHeader));

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [location.pathname]);

  const [activeCaseStudy, setActiveCaseStudy] = useState(null);
  const homeScrollYRef = useRef(0);
  const pendingHomeScrollRestoreRef = useRef(false);
  const openCaseStudy = (id) => {
    const y = window.scrollY || 0;
    homeScrollYRef.current = y;
    sessionStorage.setItem('homeScrollY', String(y));
    pendingHomeScrollRestoreRef.current = true;
    if (id === 'creationbase') navigate('/creationbase');
    else if (id === 'wim') navigate('/wim');
    else if (id === 'continuity') navigate('/continuity');
    else if (id === 'vozey') navigate('/vozey');
    else if (id === 'knwnlocal') navigate('/knwnlocal');
    else if (id === 'bac') navigate('/boise-analog-club');
    else if (id === 'ricochet') navigate('/ricochet');
    else if (id === 'micron') navigate('/micron');
    else if (id === 'photography') navigate('/photography');
    else if (id === 'playground') navigate('/playground');
  };

  const openContact = () => {
    setMobileNavOpen(false);
    if (location.pathname === '/') {
      const y = window.scrollY || 0;
      homeScrollYRef.current = y;
      sessionStorage.setItem('homeScrollY', String(y));
      pendingHomeScrollRestoreRef.current = true;
    } else {
      pendingHomeScrollRestoreRef.current = false;
    }
    navigate('/contact');
  };

  const goToSection = (id) => {
    setMobileNavOpen(false);
    pendingHomeScrollRestoreRef.current = false;
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${id}`);
    } else {
      window.location.hash = id;
    }
  };

  const restoreHomeScroll = () => {
    const stored = sessionStorage.getItem('homeScrollY');
    const y = stored ? Number(stored) : homeScrollYRef.current;
    window.scrollTo(0, Number.isFinite(y) ? y : 0);
  };

  useEffect(() => {
    if (location.pathname !== '/') return;
    const hash = (location.hash || '').replace('#', '');
    if (!hash) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const pathname = location.pathname;
    if (pathname === '/creationbase') setActiveCaseStudy('creationbase');
    else if (pathname === '/wim') setActiveCaseStudy('wim');
    else if (pathname === '/fastburger') {
      setActiveCaseStudy(null);
      navigate('/', { replace: true });
    }
    else if (pathname === '/continuity') setActiveCaseStudy('continuity');
    else if (pathname === '/vozey') setActiveCaseStudy('vozey');
    else if (pathname === '/knwnlocal') setActiveCaseStudy('knwnlocal');
    else if (pathname === '/boise-analog-club') setActiveCaseStudy('bac');
    else if (pathname === '/ricochet') setActiveCaseStudy('ricochet');
    else if (pathname === '/micron') setActiveCaseStudy('micron');
    else if (pathname === '/photography') setActiveCaseStudy('photography');
    else if (pathname === '/playground') setActiveCaseStudy('playground');
    else if (pathname === '/contact') setActiveCaseStudy('contact');
    else if (
      pathname === '/services' ||
      pathname === '/merch' ||
      pathname === '/merch/cart' ||
      pathname === '/merch/checkout' ||
      pathname === '/blog' ||
      pathname.startsWith('/blog/') ||
      pathname === '/material-lab' ||
      pathname.startsWith('/material-lab/') ||
      pathname === '/tools' ||
      pathname.startsWith('/tools/') ||
      pathname === '/gallery' ||
      pathname === '/worksharp'
    ) {
      setActiveCaseStudy(null);
      navigate('/', { replace: true });
    }
    else setActiveCaseStudy(null);
  }, [location.pathname, navigate]);

  const headerColor = UI_LIGHT;
  const headerLogoSrc = '/images/new logo.webp';
  const mobileNavBg = 'rgba(0, 0, 0, 0.62)';
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothScrollVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const navScrollSpin = useMotionValue(0);
  const navScrollSpinReverse = useTransform(navScrollSpin, (v) => -v);
  const navScrollRotate = navScrollSpin;
  const navScrollRotateReverse = navScrollSpinReverse;
  const [cursorEnabled, setCursorEnabled] = useState(false);
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const cursorXSpring = useSpring(cursorX, { damping: 30, stiffness: 500, mass: 0.2 });
  const cursorYSpring = useSpring(cursorY, { damping: 30, stiffness: 500, mass: 0.2 });

  useEffect(() => {
    if (reduceMotion) {
      setCursorEnabled(false);
      return;
    }
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const hoverQuery = window.matchMedia('(hover: hover)');
    const update = () => setCursorEnabled(pointerQuery.matches && hoverQuery.matches);
    update();
    if (pointerQuery.addEventListener) {
      pointerQuery.addEventListener('change', update);
      hoverQuery.addEventListener('change', update);
      return () => {
        pointerQuery.removeEventListener('change', update);
        hoverQuery.removeEventListener('change', update);
      };
    }
    pointerQuery.addListener(update);
    hoverQuery.addListener(update);
    return () => {
      pointerQuery.removeListener(update);
      hoverQuery.removeListener(update);
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (!cursorEnabled) return;
    const onMove = (ev) => {
      cursorX.set(ev.clientX);
      cursorY.set(ev.clientY);
    };
    const onLeave = () => {
      cursorX.set(-100);
      cursorY.set(-100);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorEnabled, cursorX, cursorY]);

  useAnimationFrame((_, delta) => {
    if (reduceMotion) return;
    const v = smoothScrollVelocity.get();
    const clamped = Math.max(-4000, Math.min(4000, v));
    navScrollSpin.set(navScrollSpin.get() + clamped * 0.05 * (delta / 1000));
  });

  const goHome = () => {
    setNavLogoSpinTick((value) => value + 1);
    setMobileNavOpen(false);
    pendingHomeScrollRestoreRef.current = false;
    homeScrollYRef.current = 0;
    sessionStorage.removeItem('homeScrollY');
    setHeaderTheme('dark');
    if (location.pathname !== '/') navigate('/');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const toggleMobileNav = () => {
    setNavLogoSpinTick((value) => value + 1);
    setMobileNavOpen((value) => !value);
  };

  return (
    <div className="app">
      <Schema type="LocalBusiness" />
      <IntroLoader />
      {cursorEnabled && (
         <motion.div
           aria-hidden="true"
           className="cursor-follower"
           style={{ x: cursorXSpring, y: cursorYSpring }}
         />
       )}
      {cursorEnabled && <CursorHint />}
      <motion.header 
        className="site-header"
        data-mobile-nav-open={mobileNavOpen ? 'true' : 'false'}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{ 
          color: headerColor
        }}
      >
        <nav className="site-nav" aria-label="Primary">
          <div className="site-nav__menu-button">
            <button
              type="button"
              className="site-nav__home-link"
              aria-label="Go to home"
              onClick={goHome}
            >
              <span className="site-nav__menu-logos" aria-hidden="true">
                <motion.span style={{ display: 'inline-flex', rotate: navScrollRotate }}>
                  <motion.img
                    src={headerLogoSrc}
                    alt=""
                    className="site-nav__menu-logo"
                    animate={{ rotate: navLogoSpinTick * 360 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                </motion.span>
                <motion.span style={{ display: 'inline-flex', rotate: navScrollRotateReverse }}>
                  <motion.img
                    src={headerLogoSrc}
                    alt=""
                    className="site-nav__menu-logo"
                    animate={{ rotate: navLogoSpinTick * -360 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                </motion.span>
              </span>
            </button>
            <button
              type="button"
              className="site-nav__menu-toggle"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-panel"
              onClick={toggleMobileNav}
            >
              <span className="site-nav__menu-label">{mobileNavOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            id="mobile-nav-panel"
            key="mobile-nav"
            className="mobile-nav-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileNavOpen(false)}
            style={{ background: mobileNavBg, color: headerColor }}
          >
            {/* Same moving grain as the hero, filling the open menu. */}
            <GrainBackdrop rotation={160} speed={1} />
            <motion.div
              className="mobile-nav-panel__inner"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(ev) => ev.stopPropagation()}
            >
              <div className="mobile-nav-grid">
                <button type="button" className="mobile-nav-link" onClick={() => goToSection('design')}>
                  Brand Design
                </button>
                <button type="button" className="mobile-nav-link" onClick={() => goToSection('dev')}>
                  UI/UX Design
                </button>
                <button type="button" className="mobile-nav-link" onClick={() => goToSection('resume')}>
                  Resume
                </button>
                <button type="button" className="mobile-nav-link" onClick={() => goToSection('about')}>
                  About
                </button>
                <button type="button" className="mobile-nav-link" onClick={openContact}>
                  Contact Form
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          if (!activeCaseStudy && pendingHomeScrollRestoreRef.current) {
            requestAnimationFrame(() => requestAnimationFrame(() => restoreHomeScroll()));
            pendingHomeScrollRestoreRef.current = false;
          }
        }}
      >
        {activeCaseStudy === 'contact' ? (
          <Contact key="contact" />
        ) : activeCaseStudy === 'creationbase' ? (
          <CreationbaseProject key="creationbase" />
        ) : activeCaseStudy === 'wim' ? (
          <WimProject key="wim" />
        ) : activeCaseStudy === 'continuity' ? (
          <ContinuityProject key="continuity" />
        ) : activeCaseStudy === 'vozey' ? (
          <VozeyProject key="vozey" />
        ) : activeCaseStudy === 'bac' ? (
          <BoiseAnalogClubProject key="bac" />
        ) : activeCaseStudy === 'knwnlocal' ? (
          <KnwnLocalProject key="knwnlocal" />
        ) : activeCaseStudy === 'ricochet' ? (
          <RicochetProject key="ricochet" />
        ) : activeCaseStudy === 'micron' ? (
          <MicronProject key="micron" />
        ) : activeCaseStudy === 'photography' ? (
          <PhotographyProject key="photography" />
        ) : activeCaseStudy === 'playground' ? (
          <Playground key="playground" />
        ) : (
          <motion.div
            key="homepage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Hero */}
            <section data-header-theme="light" style={{ position: 'relative', overflow: 'hidden', background: UI_DARK, color: UI_LIGHT, borderBottom: HOME_SECTION_DIVIDER }}>
              <GrainBackdrop rotation={160} speed={1} fadeBottom />
              <div style={{ minHeight: 'var(--home-hero-min-h)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: 'var(--spacing-lg)', padding: 'var(--spacing-md) var(--spacing-md) var(--spacing-sm)', position: 'relative', zIndex: 1 }}>
                <h1 className="home-hero__title" ref={setHeroTitleNode} style={{ 
                  fontFamily: 'var(--font-display)', fontWeight: 'var(--font-display-weight)', 
                  fontSynthesis: 'weight',
                  marginBottom: 'auto',
                  fontSize: heroTitleFontSizePx > 0 ? `${heroTitleFontSizePx}px` : undefined,
                }}>
                  <div className="home-hero__title-line" style={{ overflow: 'hidden', paddingBottom: '0.1em' }}>
                    <DecryptText as="span" text={HOME_HERO_TITLE_LINES[0]} trigger="mount" delay={200} duration={900} />
                  </div>
                  <div className="home-hero__title-line" style={{ overflow: 'hidden', paddingBottom: '0.1em' }}>
                    <DecryptText as="span" text={HOME_HERO_TITLE_LINES[1]} trigger="mount" delay={320} duration={900} />
                  </div>
                </h1>
                <motion.div 
                  className="home-hero__meta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(220px, 1.15fr) minmax(240px, 1.7fr) minmax(160px, 0.9fr)',
                    alignItems: 'start',
                    gap: 'var(--spacing-lg)'
                  }}
                >
                  <div className="small-text home-hero__identity" style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.2 }}>
                    <div className="home-hero__identity-desktop home-hero__meta-col">
                      <div className="home-hero__meta-top">
                        <span data-boast style={{ fontWeight: 'var(--font-mono-weight-bold)' }}>Forrest Tindall</span>
                        <span style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--color-text)', display: 'inline-block', flex: '0 0 auto' }} />
                      </div>
                      <div className="home-hero__meta-bottom">Senior Design Engineer</div>
                    </div>
                    <div className="home-hero__identity-mobile">
                      <div style={{ fontWeight: 'var(--font-mono-weight-bold)' }}><span data-boast>Forrest Tindall</span> •</div>
                      <div>Senior Design Engineer</div>
                    </div>
                  </div>
                  <div className="small-text home-hero__services home-hero__meta-col" style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.2, textAlign: 'center', fontWeight: 'var(--font-mono-weight-bold)' }}>
                    <div className="home-hero__meta-top" style={{ visibility: 'hidden' }}>Spacer</div>
                    <div className="home-hero__meta-bottom">UI/UX + Product + Brand + Visual Systems</div>
                  </div>
                  <div className="small-text home-hero__availability home-hero__meta-col" style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.2, justifySelf: 'end', textAlign: 'right' }}>
                    <div className="home-hero__meta-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                      <span>currently:</span>
                      <span style={{ width: '8px', height: '8px', borderRadius: '999px', background: HERO_AVAILABILITY.color, display: 'inline-block' }} />
                      <span>{HERO_AVAILABILITY.label}</span>
                    </div>
                    <div className="home-hero__meta-bottom">Remote / Worldwide</div>
                  </div>
                </motion.div>
              </div>

            </section>



            {/* Featured Case Studies */}
            <motion.section 
              data-header-theme="light"
              style={{ 
                padding: '0',
                borderBottom: 'none',
                minHeight: 'auto',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div className="home-project-stack">
                {INDEX01_PROJECTS.map((project, index) => (
                  <article
                    key={project.id}
                    className="home-project-layer"
                    style={{ zIndex: index + 1 }}
                  >
                    <motion.div
                      onClick={() => openCaseStudy(project.id)}
                      className="home-project-layer__sticky"
                    >
                      <div className="home-project-layer__panel">
                        <motion.div className="home-project-layer__media" whileHover="hover">
                          <div className="home-project-layer__media-main">
                            {/\.mp4$/i.test(project.primaryImage) ? (
                              <LazyVideo
                                src={project.primaryImage}
                                alt={project.primaryAlt}
                                className="home-project-layer__image"
                              />
                            ) : (
                              <img
                                src={project.primaryImage}
                                alt={project.primaryAlt}
                                className="home-project-layer__image"
                              />
                            )}
                          </div>
                          <div className="home-project-layer__media-side">
                            {project.secondaryVideo ? (
                              <video
                                src={project.secondaryVideo}
                                poster={project.secondaryImage}
                                aria-label={project.secondaryAlt}
                                className="home-project-layer__image"
                                autoPlay
                                muted
                                loop
                                playsInline
                                preload="metadata"
                              />
                            ) : (
                            <img
                              src={project.secondaryImage}
                              alt={project.secondaryAlt}
                              className="home-project-layer__image"
                              onError={(ev) => {
                                // Swap to the fallback once. React keeps calling this handler on every
                                // error (clearing .onerror doesn't detach it), so without this guard a
                                // failing fallback re-requests itself in a tight loop (~600/s).
                                const img = ev.currentTarget;
                                if (img.dataset.fallbackTried) return;
                                img.dataset.fallbackTried = '1';
                                img.src = project.secondaryFallbackImage || project.primaryImage;
                              }}
                            />
                            )}
                          </div>
                          <motion.div
                            className="home-project-layer__media-overlay"
                            variants={{
                              hover: { opacity: 1 },
                            }}
                          >
                            <div className="home-project-layer__media-overlay-panels" aria-hidden="true">
                              <div className="home-project-layer__media-overlay-panel home-project-layer__media-overlay-panel--main" />
                              <div className="home-project-layer__media-overlay-panel home-project-layer__media-overlay-panel--side" />
                            </div>
                            {cursorEnabled ? (
                              <CursorTag label="View" within=".home-project-layer__media" />
                            ) : (
                              <div className="home-project-layer__view-chip">View</div>
                            )}
                          </motion.div>
                        </motion.div>
                        <div className="home-project-layer__meta">
                          <div className="home-project-layer__copy">
                            <h3
                              className="home-project-layer__inline-title"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 'var(--font-mono-weight-bold)',
                                fontSize: 'var(--fs-sm)',
                                lineHeight: 1.2,
                                color: UI_LIGHT,
                                margin: 0,
                                textTransform: 'uppercase',
                                letterSpacing: '0.02em',
                              }}
                            >
                              {`${project.titleLines.join(' ')} •`}
                            </h3>
                            <div className="home-project-layer__details small-text">
                              <span>{project.scope}</span>
                              <span>{`Project (${String(index + 1).padStart(2, '0')})`}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </article>
                ))}
              </div>
            </motion.section>

            <section id="dev" style={{ padding: 'var(--spacing-xxl) var(--spacing-md)', background: UI_DARK, color: UI_LIGHT }}>
              <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-xl)', alignItems: 'baseline', paddingBottom: 'var(--spacing-sm)', borderBottom: HOME_SECTION_DIVIDER }}>
                <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0, color: UI_LIGHT }}>
                  <DecryptText as="span" text="UI/UX DESIGN + DEV" trigger="inView" duration={800} />
                </h2>
                <span className="small-text">Index (03)</span>
              </div>
              
              <div className="uiux-rows">
                {projects.reduce((rows, project, idx) => {
                  const rowIndex = Math.floor(idx / 2);
                  if (!rows[rowIndex]) rows[rowIndex] = [];
                  rows[rowIndex].push(project);
                  return rows;
                }, []).map((row, rIdx) => {
                  const single = row.length === 1;
                  const rowClass = single ? 'uiux-row uiux-row--single' : (rIdx % 2 === 0 ? 'uiux-row uiux-row--left' : 'uiux-row uiux-row--right');
                  return (
                    <div key={`uiux-row-${rIdx}`} className={rowClass}>
                      {row.map((project) => (
                        <motion.div
                          key={project.title}
                          className="uiux-card"
                          initial={{ opacity: 0, y: 50 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-10%" }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          onClick={() => setSelectedProject(project)}
                        >
                          <div className="uiux-frame">
                            {/\.mp4$/i.test(project.image) ? (
                              <LazyVideo src={project.image} poster={project.poster} alt={project.title} />
                            ) : (
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                decoding="async"
                                onError={(ev) => {
                                  const card = ev.currentTarget.closest('.uiux-card');
                                  if (card) card.style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>

            <section id="design" style={{ padding: 'var(--spacing-xxl) var(--spacing-md)', background: UI_DARK, color: UI_LIGHT }}>
              <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-xl)', alignItems: 'baseline', paddingBottom: 'var(--spacing-sm)', borderBottom: HOME_SECTION_DIVIDER }}>
                <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0, color: UI_LIGHT }}>
                  <DecryptText as="span" text="BRAND DESIGN" trigger="inView" duration={800} />
                </h2>
                <span className="small-text">Index (04)</span>
              </div>

              <div className="uiux-rows">
                {graphicDesign.reduce((rows, project, idx) => {
                  const rowIndex = Math.floor(idx / 2);
                  if (!rows[rowIndex]) rows[rowIndex] = [];
                  rows[rowIndex].push(project);
                  return rows;
                }, []).map((row, rIdx) => {
                  const single = row.length === 1;
                  const rowClass = single ? 'uiux-row uiux-row--single' : (rIdx % 2 === 0 ? 'uiux-row uiux-row--left' : 'uiux-row uiux-row--right');
                  return (
                    <div key={`design-row-${rIdx}`} className={rowClass}>
                      {row.map((project) => (
                        <motion.div
                          key={project.image}
                          className="uiux-card"
                          initial={{ opacity: 0, y: 50 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-10%" }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          onClick={() => setSelectedProject(project)}
                        >
                          <div className="uiux-frame">
                            {/\.mp4$/i.test(project.image) ? (
                              <LazyVideo src={project.image} poster={project.poster} alt={project.title} />
                            ) : (
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                decoding="async"
                                onError={(ev) => {
                                  const card = ev.currentTarget.closest('.uiux-card');
                                  if (card) card.style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>

            <section id="resume" className="grain-section" style={{ position: 'relative', overflow: 'hidden', padding: 'var(--spacing-xxl) var(--spacing-md)', paddingBottom: 'calc(var(--spacing-xxl) + var(--spacing-lg))', background: UI_DARK, color: UI_LIGHT }}>
              <GrainBackdrop rotation={300} speed={1} fadeTop fadeBottom />
              <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-xl)', alignItems: 'baseline', paddingBottom: 'var(--spacing-sm)', borderBottom: HOME_SECTION_DIVIDER }}>
                <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0, color: UI_LIGHT }}>
                  <DecryptText as="span" text="RESUME" trigger="inView" duration={800} />
                </h2>
                <span className="small-text">Index (05)</span>
              </div>

              <div className="resume-timeline" role="list">
                {WORK_HISTORY.map((item, index) => (
                  <div
                    key={`${item.year}-${item.company}-${item.role}`}
                    className={`resume-item${index % 2 === 0 ? ' is-lower' : ' is-upper'}`}
                    role="listitem"
                  >
                    <div className="resume-connector" aria-hidden="true">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                        <line
                          x1="50"
                          y1="50"
                          x2={index % 2 === 0 ? '56' : '44'}
                          y2={index % 2 === 0 ? '67' : '33'}
                        />
                      </svg>
                    </div>
                    <div className="resume-rail" aria-hidden="true" />
                    <div className="resume-content">
                      <div className="resume-top">
                        <div className="resume-company">
                          <span className={`resume-name-dot${item.current ? ' is-current' : ''}`} aria-hidden="true" />
                          <span>{item.company}</span>
                        </div>
                        <div className="resume-year">
                          {item.current ? 'CURRENT' : item.year}
                        </div>
                      </div>
                      <div className="resume-role small-text">
                        {item.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 'var(--spacing-xl)' }}>
                <span className="small-text" style={{ display: 'block', marginBottom: 'var(--spacing-md)' }}>TECH STACK</span>
                <div className="tech-stack">
                  {TECH_STACK.map((tech) => (
                    <div key={tech} style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <TechIcon name={tech} size={16} />
                      <span style={{ overflowWrap: 'anywhere' }}>{tech}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 'calc(var(--spacing-xxl) + var(--spacing-lg))' }}>
                <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-xl)', alignItems: 'baseline', paddingBottom: 'var(--spacing-sm)', borderBottom: HOME_SECTION_DIVIDER }}>
                  <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0, color: UI_LIGHT }}>
                    <DecryptText as="span" text="TESTIMONIALS" trigger="inView" duration={800} />
                  </h2>
                  <span className="small-text">Index (05.1)</span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
                  gap: 'var(--spacing-lg)',
                  alignItems: 'start',
                }}>
                  {testimonials.map((testimonial, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        borderTop: HOME_SECTION_DIVIDER,
                        paddingTop: 'var(--spacing-md)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            border: `1px solid ${UI_LIGHT}`,
                            position: 'relative',
                            display: 'grid',
                            placeItems: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '13px'
                          }}>
                            {/* Initials sit under the photo and show if it is missing. */}
                            <span aria-hidden="true">{testimonial.name.split(' ').map((w) => w[0]).join('')}</span>
                            <img
                              src={testimonial.image}
                              alt={testimonial.name}
                              onError={(ev) => { ev.currentTarget.style.display = 'none'; }}
                              style={{
                                position: 'absolute',
                                inset: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                            />
                          </div>
                          <div style={{
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 'var(--font-mono-weight)',
                            fontSize: 'var(--fs-sm)',
                            textTransform: 'uppercase'
                          }}>
                            [{testimonial.name}]
                            {testimonial.role && (
                              <span style={{ color: 'var(--color-text-muted)', marginLeft: '0.5em' }}>{testimonial.role}</span>
                            )}
                          </div>
                        </div>

                        <div className="small-text" style={{ color: UI_LIGHT }}>
                          {`T${String(i + 1).padStart(2, '0')}`}
                        </div>
                      </div>

                      <div>
                        <h4 style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 'var(--font-mono-weight-bold)',
                          fontSize: 'var(--fs-sm)',
                          textTransform: 'uppercase',
                          marginBottom: 'var(--spacing-sm)',
                          lineHeight: 1,
                          letterSpacing: '0.02em'
                        }}>
                          {testimonial.headline}
                        </h4>
                        <p className="small-text" style={{
                          lineHeight: 1.6,
                          marginBottom: 'var(--spacing-md)',
                          textTransform: 'uppercase',
                          maxWidth: '90%'
                        }}>
                          “{testimonial.text}”
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            <section id="about" style={{ padding: '0', background: UI_DARK, color: UI_LIGHT, minHeight: 'auto', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
              <div className="studio-practice">
                <div className="studio-practice__header">
                  <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'baseline', borderBottom: HOME_SECTION_DIVIDER, paddingBottom: 'var(--spacing-sm)' }}>
                    <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0 }}>
                      <DecryptText as="span" text="ABOUT" trigger="inView" duration={800} />
                    </h2>
                    <span className="small-text">Index (06)</span>
                  </div>
                </div>

                <div className="studio-practice__grid">
                  <div className="studio-practice__content">
                    <div className="studio-practice__top">
                      <div className="studio-practice__copy">
                        <div className="studio-practice__team-meta" style={{ marginBottom: 'var(--spacing-md)', alignSelf: 'start', justifySelf: 'start', textAlign: 'left' }}>
                          <div className="studio-practice__team-name">Forrest Tindall</div>
                          <div className="studio-practice__team-role">Senior UI/UX Designer / Design Engineer / Creative Director</div>
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', lineHeight: 1.6 }}>
                          I am a Senior UI/UX designer and design engineer who builds. My path into tech started in blue-collar work, an environment that taught me how to solve practical, real-world problems under pressure. Today, I apply that same grounded, no-nonsense work ethic to digital products, translating complex user needs into clean, functional interfaces and production-ready code.
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: 'var(--spacing-md)', lineHeight: 1.6 }}>
                          Based in Boise, Idaho, I operate across the entire product lifecycle, bridging the gap between high-fidelity visual systems and technical implementation. Alongside my client and product work, I am the Creative Director of Creationbase, my own design and development studio where I lead brand, product, and front-end work end to end.
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: 'var(--spacing-lg)', fontWeight: 'var(--font-mono-weight-bold)' }}>
                          Focus Areas
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: '10px', lineHeight: 1.6 }}>
                          Product &amp; UI/UX Design: Systems thinking, high-fidelity prototyping, and interface design in Figma.
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: '10px', lineHeight: 1.6 }}>
                          Visual System Design: Building brand identity systems and UI/UX design systems that stay consistent across products and touchpoints.
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: '10px', lineHeight: 1.6 }}>
                          Front-End Development: Translating complex layouts into clean, semantic code from scratch.
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: 'var(--spacing-lg)', fontWeight: 'var(--font-mono-weight-bold)' }}>
                          Outside the Screen
                        </div>
                        <div className="small-text" style={{ maxWidth: '640px', marginTop: '10px', lineHeight: 1.6 }}>
                          When I&apos;m not designing or coding, I&apos;m usually behind an analog rangefinder camera. I have a deep interest in street photography and run Boise Analog Club in Boise.
                        </div>
                      </div>

                      <div className="studio-practice__team">
                        <div className="studio-practice__team-grid">
                          <div className="studio-practice__team-card">
                            <div className="studio-practice__team-image">
                              <img src="/images/new-2.JPG" alt="Forrest Tindall" loading="lazy" decoding="async" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="studio-practice__passion">
                      <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'baseline', borderBottom: HOME_SECTION_DIVIDER, paddingBottom: 'var(--spacing-sm)' }}>
                        <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0 }}>
                          <DecryptText as="span" text="PASSION PROJECTS" trigger="inView" duration={800} />
                        </h2>
                    <span className="small-text">Index (06.1)</span>
                      </div>

                      <div className="passion-projects-block">
                        <div className="passion-projects-grid">
                          <div className="passion-projects-item passion-projects-item--full">
                            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-md)' }}>
                              <div className="small-text">PLAYGROUND</div>
                              <motion.button
                                onClick={() => openCaseStudy('playground')}
                                whileHover={{ opacity: 0.7 }}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 'var(--spacing-sm)',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 'var(--font-mono-weight)',
                                  fontSize: 'var(--fs-sm)',
                                  textTransform: 'uppercase',
                                  color: UI_LIGHT,
                                }}
                              >
                                [VIEW]
                                <ArrowUpRight size={20} weight="thin" aria-hidden="true" focusable="false" />
                              </motion.button>
                            </div>
                            <div className="small-text" style={{ marginTop: 'var(--spacing-sm)', opacity: 0.85 }}>
                              Experiments in design, art, development, and image-making.
                            </div>
                          </div>
                          <div className="passion-projects-item passion-projects-item--full">
                            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-md)' }}>
                              <div className="small-text">PHOTOGRAPHY</div>
                              <motion.a
                                href="https://www.forresttindall.art"
                                target="_blank"
                                rel="noreferrer"
                                whileHover={{ opacity: 0.7 }}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 'var(--spacing-sm)',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 'var(--font-mono-weight)',
                                  fontSize: 'var(--fs-sm)',
                                  textTransform: 'uppercase',
                                  color: UI_LIGHT,
                                  textDecoration: 'none',
                                }}
                              >
                                [VIEW]
                                <ArrowUpRight size={20} weight="thin" aria-hidden="true" focusable="false" />
                              </motion.a>
                            </div>
                            <div className="small-text" style={{ marginTop: 'var(--spacing-sm)', opacity: 0.85 }}>
                              Analog and street photography portfolio.
                            </div>
                          </div>
                          <div className="passion-projects-item passion-projects-item--full">
                            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-md)' }}>
                              <div className="small-text">BOISE ANALOG CLUB</div>
                              <motion.a
                                href="https://www.boiseanalogclub.com"
                                target="_blank"
                                rel="noreferrer"
                                whileHover={{ opacity: 0.7 }}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 'var(--spacing-sm)',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 'var(--font-mono-weight)',
                                  fontSize: 'var(--fs-sm)',
                                  textTransform: 'uppercase',
                                  color: UI_LIGHT,
                                  textDecoration: 'none',
                                }}
                              >
                                [VIEW]
                                <ArrowUpRight size={20} weight="thin" aria-hidden="true" focusable="false" />
                              </motion.a>
                            </div>
                            <div className="small-text" style={{ marginTop: 'var(--spacing-sm)', opacity: 0.85 }}>
                              Boise film photography community, events, and print zines.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* What sets me apart: the Creationbase About page's expanding columns, on a grain band */}
            <section id="different" className="grain-section" style={{ position: 'relative', overflow: 'hidden', padding: 'var(--spacing-xxl) var(--spacing-md)', background: UI_DARK, color: UI_LIGHT }}>
              <GrainBackdrop rotation={300} speed={1} fadeTop fadeBottom />
              <div className="flex" style={{ justifyContent: 'space-between', marginBottom: 'var(--spacing-xl)', alignItems: 'baseline', paddingBottom: 'var(--spacing-sm)', borderBottom: HOME_SECTION_DIVIDER }}>
                <h2 className="section-title" style={{ fontSize: 'var(--fs-xl)', marginBottom: 0, color: UI_LIGHT }}>
                  <DecryptText as="span" text="WHAT SETS ME APART" trigger="inView" duration={800} />
                </h2>
                <span className="small-text">Index (07)</span>
              </div>
              <ServiceColumnList items={DIFFERENCES} href="/contact" more="Work with me →" onFollow={openContact} />
            </section>
          </motion.div>
        )}
      </AnimatePresence>
      <SiteFooter onContactClick={openContact} />
      <Analytics />
    </div>
  );
}

export default App;
