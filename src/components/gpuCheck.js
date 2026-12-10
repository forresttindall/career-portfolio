// Is there a real GPU to run the WebGL grain on?
//
// Without one (PageSpeed/Lighthouse test machines, VMs, remote desktops, some budget phones and old laptops with
// blocklisted drivers) the browser renders WebGL in software. The grain shader then takes hundreds of
// milliseconds per frame and freezes the page, so those devices keep the flat base color instead.
//
// The check opens a throwaway WebGL context: refused outright with failIfMajorPerformanceCaveat when it would be
// software-rendered, and the renderer name catches the rest. On a software renderer just creating that context
// blocks its thread for 0.6-2 seconds, so it runs in a Web Worker on an OffscreenCanvas (Safari 17+, Firefox,
// Chrome) and never touches the main thread. Browsers without that fall back to the same check on the main
// thread at an idle moment, which is quick wherever a GPU is present.

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen|apple software/i;

// Shared by the worker and the main-thread fallback (stringified into the worker, so it must stay self-contained).
function probeRenderer(canvas) {
  try {
    const opts = { failIfMajorPerformanceCaveat: true };
    const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
    if (!gl) return '';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || 'unknown');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return renderer;
  } catch {
    return '';
  }
}

const judge = (renderer) => Boolean(renderer) && !SOFTWARE.test(renderer);

const mainThreadCheck = () => new Promise((resolve) => {
  const ric = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 200));
  ric(() => resolve(judge(probeRenderer(document.createElement('canvas')))), { timeout: 1500 });
});

const workerCheck = () => new Promise((resolve, reject) => {
  // Bound to a local name: the production build renames the function, so it can't be called by its source name.
  const source = `const probe = ${probeRenderer.toString()};
    onmessage = () => { postMessage(typeof OffscreenCanvas === 'undefined' ? null : probe(new OffscreenCanvas(1, 1))); };`;
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(url);
  const finish = (fn, value) => { worker.terminate(); URL.revokeObjectURL(url); fn(value); };
  worker.onmessage = (ev) => {
    if (ev.data === null) finish(reject, new Error('no OffscreenCanvas in workers'));
    else finish(resolve, judge(ev.data));
  };
  worker.onerror = (err) => finish(reject, err);
  worker.postMessage(0);
});

let result;

export const whenFastGpu = () => {
  if (!result) {
    result = (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined'
      ? workerCheck()
      : Promise.reject(new Error('no worker canvas'))
    ).catch(mainThreadCheck);
  }
  return result;
};
