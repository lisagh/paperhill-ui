/**
 * The paper world behind the page. The first picture is in index.html, so it is there before anything else has loaded.
 * Every scene is a layer of its own: the next one lies on top of the last and folds open there.
 * tools/record-scene.mjs makes the pictures and the films.
 */
import type { SceneName } from '../src/Scene';
import { createFilms, tallScreen, wantsMotion, type Films } from '../src/film';

const still = document.getElementById('still') as HTMLElement;
const tall = matchMedia(tallScreen);
/** Someone who asked for less motion or less data starts with the picture only. */
export const movesAtFirst = wantsMotion();

type Layer = { element: HTMLElement; scene: string; films?: Films; shape?: string };
let top: Layer = { element: still.firstElementChild as HTMLElement, scene: still.dataset.scene! };
const drop = (layer: Layer) => { layer.films?.stop(); layer.films = undefined; };

function add(scene: SceneName): Layer {
  const element = top.element.cloneNode(false) as HTMLElement;
  element.innerHTML = `<picture><source media="${tallScreen}" srcset="./scenes/${scene}-tall-1080.webp"><img src="./scenes/${scene}-wide-2560.webp" srcset="./scenes/${scene}-wide-1440.webp 1440w, ./scenes/${scene}-wide-2560.webp 2560w" sizes="100vw" alt=""></picture>`;
  element.classList.add('waiting');
  still.append(element);
  return { element, scene };
}
const start = (layer: Layer) => {
  const shape = tall.matches ? 'tall' : 'wide';
  if (layer.shape !== shape) { drop(layer); layer.shape = shape; layer.films = createFilms(layer.element, (part) => `./scenes/${layer.scene}-${shape}-${part}.mp4`); }
  layer.films!.play();
};

export function showScene(scene: SceneName | null, moving: boolean) {
  document.documentElement.classList.toggle('scene', !!scene);
  if (!scene) { drop(top); top.shape = undefined; return; }
  if (top.scene !== scene) {
    const old = top, layer = add(scene);
    top = layer;
    still.dataset.scene = scene;
    if (moving) start(layer);
    // It is shown when its film runs, so that one sees it unfold. A slow line gets the picture first.
    const show = () => {
      clearTimeout(slow);
      if (!layer.element.classList.contains('waiting')) return;
      layer.element.classList.remove('waiting');
      setTimeout(() => { drop(old); old.element.remove(); }, 700);
    };
    const picture = layer.element.querySelector('img')!, ready = () => picture.decode().then(show, show);
    const slow = setTimeout(ready, moving ? 1500 : 0);
    layer.element.querySelectorAll('video').forEach((video) => video.addEventListener('playing', show, { once: true }));
    return;
  }
  if (moving) start(top); else top.films?.pause();
}
