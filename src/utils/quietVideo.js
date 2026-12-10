// Background videos are silent, looping, autoplaying visuals: never players.
//
// React sets `muted` only as a DOM property and never writes the attribute into the HTML. Firefox for Android
// decides autoplay from the attribute, so it treats the videos as having sound, blocks autoplay and shows its own
// play controls. This writes the attributes every browser checks, keeps controls and picture-in-picture off, and
// retries autoplay. quietAllVideos watches the page, so videos that mount later (route changes, LazyVideo) are
// covered too. A video that is meant to be a player (the Tools export preview) opts out with data-player.

export const quietVideo = (video) => {
  if (!video || video.dataset.player !== undefined || video.dataset.quiet === '1') return;
  video.dataset.quiet = '1';
  video.muted = true;
  video.defaultMuted = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.controls = false;
  video.removeAttribute('controls');
  video.disablePictureInPicture = true;
  video.setAttribute('disablepictureinpicture', '');
  video.disableRemotePlayback = true;
  video.setAttribute('disableremoteplayback', '');
  video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');
  if (video.autoplay && video.paused) {
    const play = () => video.play?.().catch(() => {});
    if (video.readyState >= 2) play();
    else video.addEventListener('loadeddata', play, { once: true });
  }
};

export const quietAllVideos = () => {
  if (typeof document === 'undefined') return;
  const sweep = (root) => {
    if (root.nodeName === 'VIDEO') quietVideo(root);
    root.querySelectorAll?.('video').forEach(quietVideo);
  };
  sweep(document);
  new MutationObserver((records) => {
    records.forEach((r) => {
      r.addedNodes.forEach((n) => { if (n.nodeType === 1) sweep(n); });
      // LazyVideo sets src and autoplay later: re-check autoplay when they change.
      if (r.type === 'attributes' && r.target.nodeName === 'VIDEO') {
        r.target.dataset.quiet = '';
        quietVideo(r.target);
      }
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'autoplay', 'controls'] });
};
