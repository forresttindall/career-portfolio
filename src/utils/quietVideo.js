// Background videos are decorative: muted, looping, no controls.
//
// React sets `muted` as a DOM property but never writes the HTML attribute. Firefox for Android checks the
// attribute when it decides whether a video may autoplay, so it blocks these videos and shows its native
// play controls over them instead. Writing the attribute (and the property, before any play() call) lets
// them autoplay silently with no controls, like every other browser.
export const quietVideo = (el) => {
  if (!el) return;
  el.muted = true;
  el.defaultMuted = true;
  el.setAttribute('muted', '');
  el.controls = false;
  el.removeAttribute('controls');
  el.disablePictureInPicture = true;
  el.setAttribute('disablepictureinpicture', '');
  el.setAttribute('disableremoteplayback', '');
  if (el.autoplay && el.paused) el.play?.().catch(() => {});
};
