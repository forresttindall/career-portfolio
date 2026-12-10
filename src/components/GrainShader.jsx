import { useEffect, useRef } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';

// The WebGL grain gradient (same shader as Material Lab). Its own file so GrainBackdrop can lazy-load it:
// the shader code only downloads once a backdrop scrolls near the screen.
//
// The shader library's dispose() deletes its program but never releases the WebGL context itself, so every
// unmount (the load intro closing, a remount after a lost context) leaves a live context behind until GC.
// Browsers cap live contexts and kill the oldest past the cap, which drops the visible backdrops onto the
// blurry CSS fallback. Release the context explicitly when this unmounts.
//
// onDrawn: called once the shader is really on screen (kept out of the props passed to GrainGradient). Paper
// only marks its host with data-paper-shader and sets host.paperShaderMount after its constructor succeeded, so a
// host with a canvas and a live context, held for 3 frames in a row, means real frames are being drawn.
const DRAWN_FRAMES = 3;

const GrainShader = ({ onDrawn, ...props }) => {
  const wrap = useRef(null);
  const onDrawnRef = useRef(onDrawn);
  onDrawnRef.current = onDrawn;

  useEffect(() => {
    let raf = 0;
    let streak = 0;
    const tick = () => {
      // Paper's injected <style> carries the same attribute, so skip it.
      const host = wrap.current?.querySelector('[data-paper-shader]:not(style)');
      const gl = host?.paperShaderMount?.gl;
      const ok = Boolean(host && host.querySelector('canvas') && gl && !gl.isContextLost());
      streak = ok ? streak + 1 : 0;
      if (streak >= DRAWN_FRAMES) {
        onDrawnRef.current?.();
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    // Grab the canvas once it exists: the library removes it in its own cleanup, which may run first.
    let found = null;
    const id = window.requestAnimationFrame(() => { found = el?.querySelector('canvas'); });
    return () => {
      window.cancelAnimationFrame(id);
      const canvas = found || el?.querySelector('canvas');
      if (!canvas) return;
      canvas.dataset.released = '1'; // GrainBackdrop ignores this loss: it's ours, not the browser's
      const gl = canvas.getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);
  return (
    <div ref={wrap} style={{ width: '100%', height: '100%' }}>
      <GrainGradient style={{ width: '100%', height: '100%' }} {...props} />
    </div>
  );
};

export default GrainShader;
