import { useEffect, useRef } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';

// The WebGL grain gradient (same shader as Material Lab). Its own file so GrainBackdrop can lazy-load it:
// the shader code only downloads once a backdrop scrolls near the screen.
//
// The shader library's dispose() deletes its program but never releases the WebGL context itself, so every
// unmount (the load intro closing, a remount after a lost context) leaves a live context behind until GC.
// Browsers cap live contexts and kill the oldest past the cap, which drops the visible backdrops onto the
// blurry CSS fallback. Release the context explicitly when this unmounts.
const GrainShader = (props) => {
  const wrap = useRef(null);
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
