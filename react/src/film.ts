/** A scene's moving part: a short film that folds the paper open, then one that goes round and round. */
export type Films = { play: () => void; pause: () => void; stop: () => void };

const over = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:inherit;pointer-events:none;opacity:0;transition:opacity .5s';

/** Puts the films over the picture in `host`. Each one shows once it has a frame, so nothing flashes and the picture stays if a film cannot play. */
export function createFilms(host: HTMLElement, file: (part: 'open' | 'loop') => string): Films {
  const make = (part: 'open' | 'loop') => {
    const video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, loop: part === 'loop', preload: 'auto', disableRemotePlayback: true, tabIndex: -1 });
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.style.cssText = over;
    video.addEventListener('playing', () => { video.style.opacity = '1'; }, { once: true });
    return video;
  };
  const opening = make('open'), loop = make('loop');
  // The second film is as heavy as the first. It is fetched near the end of the first, so whoever leaves earlier does without it.
  const fetchLoop = () => { if (!loop.src) loop.src = file('loop'); };
  opening.src = file('open');
  opening.addEventListener('timeupdate', () => { if (opening.duration - opening.currentTime < 2.5) fetchLoop(); });
  let wanted = false, now = opening;
  // Not allowed (a phone that saves power) or not possible: the picture stays.
  const play = () => { wanted = true; Promise.resolve(now.play()).catch(() => {}); };
  opening.addEventListener('ended', () => {
    now = loop; fetchLoop();
    loop.addEventListener('playing', () => requestAnimationFrame(() => requestAnimationFrame(() => opening.remove())), { once: true });
    if (wanted) play();
  });
  host.append(loop, opening);
  return {
    play,
    pause: () => { wanted = false; now.pause(); },
    // Without its address, a removed film stops loading.
    stop: () => { wanted = false; for (const video of [opening, loop]) { video.pause(); video.removeAttribute('src'); video.load(); video.remove(); } },
  };
}

/** False for someone who asked for less motion or less data. */
export const wantsMotion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Phones and other upright screens get the tall pictures and films. */
export const tallScreen = '(max-aspect-ratio: 4/5)';
