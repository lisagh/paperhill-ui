/**
 * The paper world behind the page. The first picture is in index.html, so it is there before anything else has loaded;
 * on the first page a short film then folds it open. tools/record-scene.mjs makes the pictures and the films.
 */
import type { SceneName } from '../src/Scene';
import { createFilms, tallScreen, wantsMotion, type Films } from '../src/film';

const still = document.getElementById('still') as HTMLElement;
const tall = matchMedia(tallScreen);
/** Someone who asked for less motion or less data starts with the picture only. */
export const movesAtFirst = wantsMotion();

let shown = '', films: Films | null = null;
const clear = () => { films?.stop(); films = null; shown = ''; };

export function showScene(scene: SceneName | null, moving: boolean) {
  document.documentElement.classList.toggle('scene', !!scene);
  if (!scene) { clear(); return; }
  if (still.dataset.scene !== scene) {
    clear();
    still.dataset.scene = scene;
    still.querySelector('source')!.srcset = `./scenes/${scene}-tall-1080.webp`;
    const picture = still.querySelector('img')!;
    picture.srcset = `./scenes/${scene}-wide-1440.webp 1440w, ./scenes/${scene}-wide-2560.webp 2560w`;
    picture.src = `./scenes/${scene}-wide-2560.webp`;
  }
  if (!moving) { films?.pause(); return; }
  const now = `${scene}-${tall.matches ? 'tall' : 'wide'}`;
  if (shown !== now) { clear(); shown = now; films = createFilms(still, (part) => `./scenes/${now}-${part}.mp4`); }
  films!.play();
}
