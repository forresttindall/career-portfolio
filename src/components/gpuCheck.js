// Is there a real GPU to run the WebGL grain on?
//
// Without one (PageSpeed/Lighthouse test machines, VMs, remote desktops, some budget phones and old laptops with
// blocklisted drivers) the browser renders WebGL in software. The grain shader then takes hundreds of
// milliseconds per frame and freezes the page, so those devices keep the CSS grain instead.
//
// The check itself must stay cheap: on a software renderer, merely creating a WebGL context blocks the main
// thread for 0.6-2 seconds. So, in order:
// 1. WebGPU, where the browser has it, describes its adapter asynchronously and at almost no cost: a hardware
//    adapter means yes, a software (fallback) adapter means no. No WebGL context is created.
// 2. Otherwise a throwaway WebGL context (refused outright with failIfMajorPerformanceCaveat when it would be
//    software-rendered; the renderer name catches the rest). That one waits for the visitor's first scroll, tap
//    or key: real visitors barely notice it, and automated page-speed tests, which never interact, never pay it.

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen|apple software/i;

const glCheck = () => {
  try {
    const canvas = document.createElement('canvas');
    const opts = { failIfMajorPerformanceCaveat: true };
    const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE.test(renderer);
  } catch {
    return false;
  }
};

// Resolves true (hardware adapter), false (software adapter) or null (no WebGPU answer).
const webGpuCheck = async () => {
  try {
    if (!navigator.gpu?.requestAdapter) return null;
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return null;
    const info = adapter.info || {};
    if (adapter.isFallbackAdapter || info.isFallbackAdapter) return false;
    return !SOFTWARE.test(`${info.vendor || ''} ${info.architecture || ''} ${info.description || ''}`);
  } catch {
    return null;
  }
};

const firstInteraction = () => new Promise((resolve) => {
  const events = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'];
  const done = () => {
    events.forEach((e) => window.removeEventListener(e, done, true));
    resolve();
  };
  events.forEach((e) => window.addEventListener(e, done, { capture: true, passive: true }));
});

let result;

export const whenFastGpu = () => {
  if (!result) {
    result = webGpuCheck().then((answer) => {
      if (answer !== null) return answer;
      return firstInteraction().then(() => new Promise((resolve) => {
        // Off the input itself, so the scroll or tap stays responsive.
        const ric = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 200));
        ric(() => resolve(glCheck()), { timeout: 1500 });
      }));
    });
  }
  return result;
};
