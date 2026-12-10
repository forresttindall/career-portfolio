import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { CAPTURE, useIntroDone } from '../intro';

// A slow, grainy, monochrome gradient band that sits behind a section to break up the flat page color.
// Ported from the Creationbase site (dark palette only; this site has no light theme).
// Place it as the first child of a `position: relative` section; it fills the section and stays behind the
// content (give the content `position: relative; z-index: 1`).
//
// What renders:
// - Always: a CSS fallback (soft gradient + film grain), so the band looks right before the shader loads,
//   with reduced motion, or without WebGL.
// - Near the screen, once the page has loaded, on a real GPU: the WebGL grain shader, lazy-loaded, fading in
//   over the fallback.
//
// Performance: the shader renders at 1x and is capped near 2 megapixels (the grain is noise, so the extra
// retina resolution is invisible but quadruples the GPU work). It pauses just off screen and is released
// (WebGL context and all) a screen away, so only the backdrops near the viewport hold GPU memory.
// Backdrops under the load intro wait for it.
//
// Recovery: browsers can drop a WebGL context at any time (Safari on background tabs or low memory, Chrome
// after a GPU reset). The shader library never rebuilds one, so the band would sit on the static CSS grain
// until a reload. On a lost context the shader is remounted with a fresh canvas once the tab is visible,
// up to MAX_RECOVERIES times in a row, then again after RETRY_MS. A failed download of the shader code also falls back to the CSS grain.

const GrainShader = lazy(() => import('./GrainShader'));

// Greys tuned to sit just off --color-bg (#111111).
const PALETTE = { colorBack: '#191918', colors: ['#2c2c2a', '#3f3f3c', '#141414'], noise: 0.35, intensity: 0.4 };

// About 1920x1080. Big sections render a little softer than native, which grain hides.
const MAX_PIXELS = 1920 * 1080;

// Remount attempts after lost contexts before staying on the CSS grain. The count resets once a fresh
// context has run for a while, so an occasional loss (a backgrounded tab) can always recover.
const MAX_RECOVERIES = 3;
const STABLE_MS = 10000;
const RETRY_MS = 15000; // after too many losses in a row, wait this long before trying again

// If the shader chunk fails to load (e.g. a deploy replaced it) or throws, show nothing: the CSS grain
// underneath stays visible.
class ShaderBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() {}
  render() { return this.state.failed ? null : this.props.children; }
}

// The shader is decoration, so it never competes with the first paint: it waits for the page to finish loading
// and for an idle moment. Then it checks for a real GPU (WebGPU's adapter, else one throwaway WebGL context). Machines without a GPU
// (software WebGL: SwiftShader, llvmpipe, Windows' basic renderer, and the servers behind PageSpeed Insights)
// render each frame on the CPU, a 1-2 second stall to compile and ~100ms per frame after that, so they keep
// the CSS grain. Decided once per page load and shared by every backdrop.
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const hasHardwareGl = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE_GL.test(renderer);
  } catch {
    return false;
  }
};
let shaderReady = null;
const whenShaderAllowed = () => {
  if (shaderReady) return shaderReady;
  shaderReady = new Promise((resolve) => {
    const idle = () => {
      // WebGPU's adapter lookup is async and cheap, and reports software (fallback) adapters. Without a GPU it
      // returns none. Only browsers without WebGPU pay for the throwaway WebGL context, which is quick on a GPU.
      const check = () => {
        if (!navigator.gpu?.requestAdapter) { resolve(hasHardwareGl()); return; }
        navigator.gpu.requestAdapter()
          .then((adapter) => {
            if (!adapter) return false;
            const info = adapter.info || {};
            if (adapter.isFallbackAdapter || info.isFallbackAdapter) return false;
            return !SOFTWARE_GL.test(`${info.vendor || ''} ${info.architecture || ''} ${info.description || ''}`);
          })
          .catch(() => hasHardwareGl())
          .then(resolve);
      };
      if (window.requestIdleCallback) window.requestIdleCallback(check, { timeout: 2500 });
      else window.setTimeout(check, 300);
    };
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });
  });
  return shaderReady;
};

// SVG film grain for the fallback layer.
const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

// fadeTop / fadeBottom: blend the band into the page color at that edge instead of ending on a hard line.
// playDuringIntro: keep moving while the load intro is up (only the intro's own backdrop sets this).
const GrainBackdrop = ({ shape = 'wave', speed = 1.2, rotation = 0, fadeTop = false, fadeBottom = false, playDuringIntro = false }) => {
  // One fade gets the longer blend (hero); a band faded on both edges splits it.
  const fadeSize = fadeTop && fadeBottom ? '32%' : '45%';
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [mounted, setMounted] = useState(false); // shader live: near the screen, released when far away
  const [reduced, setReduced] = useState(false);
  const [generation, setGeneration] = useState(0); // bumped to rebuild the shader after a lost context
  const [gaveUp, setGaveUp] = useState(false);
  const [allowed, setAllowed] = useState(false); // after load, on a GPU (see whenShaderAllowed)
  const introDone = useIntroDone();
  // Phones: the band is tall and narrow, so the soft edge stretches into a haze. Tighten it there.
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const nq = window.matchMedia('(max-width: 700px)');
    const onNarrow = () => setNarrow(nq.matches);
    nq.addEventListener('change', onNarrow);
    return () => nq.removeEventListener('change', onNarrow);
  }, []);

  useEffect(() => {
    if (CAPTURE) return undefined;
    let live = true;
    whenShaderAllowed().then((ok) => { if (live && ok) setAllowed(true); });
    return () => { live = false; };
  }, []);

  // Mount the shader when it comes near the viewport and pause it just off screen. Once it is well away
  // (more than a screen), unmount it, which releases its WebGL context. Every context holds GPU memory, and
  // iOS (Safari, and Firefox / Chrome, which run on WebKit there) kills and reloads a tab that holds too much:
  // with all six homepage backdrops kept alive, scrolling the page reloaded it back at the top.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const nearIo = new IntersectionObserver(([e]) => { setNear(e.isIntersecting); if (e.isIntersecting) setMounted(true); }, { rootMargin: '200px 0px' });
    const keepIo = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setMounted(false); }, { rootMargin: '100% 0px' });
    nearIo.observe(el);
    keepIo.observe(el);
    return () => { nearIo.disconnect(); keepIo.disconnect(); };
  }, []);

  // Lost WebGL context: rebuild the shader with a new canvas once the page is visible again.
  // webglcontextlost doesn't bubble, so listen in the capture phase on the wrapper.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let losses = 0;
    let timer = 0;
    let stableTimer = 0;
    const rebuild = () => {
      if (document.hidden) return; // a hidden tab may not get a context; wait for visibilitychange
      document.removeEventListener('visibilitychange', rebuild);
      timer = window.setTimeout(() => {
        setGeneration((g) => g + 1);
        window.clearTimeout(stableTimer);
        stableTimer = window.setTimeout(() => { losses = 0; }, STABLE_MS);
      }, 300);
    };
    let retryTimer = 0;
    const onLost = (ev) => {
      if (ev.target?.dataset?.released) return; // released on unmount, not dropped by the browser
      ev.preventDefault();
      losses += 1;
      if (losses > MAX_RECOVERIES) {
        // Several losses in a row: rest on the CSS grain for a while, then try once more from scratch,
        // rather than staying on the fallback until a reload.
        setGaveUp(true);
        window.clearTimeout(retryTimer);
        retryTimer = window.setTimeout(() => { losses = 0; setGaveUp(false); setGeneration((g) => g + 1); }, RETRY_MS);
        return;
      }
      document.addEventListener('visibilitychange', rebuild);
      rebuild();
    };
    el.addEventListener('webglcontextlost', onLost, true);
    return () => {
      el.removeEventListener('webglcontextlost', onLost, true);
      document.removeEventListener('visibilitychange', rebuild);
      window.clearTimeout(timer);
      window.clearTimeout(stableTimer);
      window.clearTimeout(retryTimer);
    };
  }, []);

  const running = near && !reduced && (introDone || playDuringIntro);

  return (
    <div ref={ref} className="grain-backdrop" aria-hidden="true">
      {/* Capture tools (often GPU-less servers) get the CSS grain: a software-rendered shader stalls the page. */}
      {mounted && allowed && !CAPTURE && !gaveUp && (
        <ShaderBoundary>
        <Suspense fallback={null}>
          <div key={generation} className="grain-backdrop__shader">
            <GrainShader
              colorBack={PALETTE.colorBack}
              colors={PALETTE.colors}
              shape={shape}
              softness={narrow ? 0.55 : 1}
              intensity={PALETTE.intensity}
              noise={PALETTE.noise}
              speed={running ? speed : 0}
              minPixelRatio={1}
              maxPixelCount={MAX_PIXELS}
              scale={1.1}
              rotation={rotation}
            />
          </div>
        </Suspense>
        </ShaderBoundary>
      )}
      {fadeTop && <div className="grain-backdrop__fade grain-backdrop__fade--top" style={{ height: fadeSize }} />}
      {fadeBottom && <div className="grain-backdrop__fade grain-backdrop__fade--bottom" style={{ height: fadeSize }} />}
      <style>{`
        .grain-backdrop {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }
        .grain-backdrop::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(60% 70% at 30% 40%, rgba(90, 90, 84, 0.35), transparent 70%),
            radial-gradient(50% 60% at 75% 65%, rgba(60, 60, 58, 0.4), transparent 70%),
            #141414;
        }
        .grain-backdrop::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: ${NOISE};
          background-size: 180px 180px;
          opacity: 0.28;
          mix-blend-mode: overlay;
        }
        .grain-backdrop__shader {
          position: absolute;
          inset: 0;
          z-index: 1;
          animation: grain-backdrop-in 1.2s ease both;
        }
        .grain-backdrop__fade {
          position: absolute;
          left: 0;
          right: 0;
          z-index: 2;
        }
        .grain-backdrop__fade--top { top: 0; background: linear-gradient(to top, transparent, var(--color-bg)); }
        .grain-backdrop__fade--bottom { bottom: 0; background: linear-gradient(to bottom, transparent, var(--color-bg)); }
        @keyframes grain-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default GrainBackdrop;
