import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createFilms, tallScreen, wantsMotion, type Films } from './film';
import { createTint, type Main, type Tint } from './tint';

export const sceneNames = ['village', 'mountain', 'forest', 'coast', 'lavender', 'camp'] as const;
export type SceneName = (typeof sceneNames)[number];

const mains: Record<SceneName, Main> = {
  village: { hue: 76, reach: 20, chroma: 0.1 }, mountain: { hue: 235, reach: 50, chroma: 0.035 }, forest: { hue: 125, reach: 68, chroma: 0.08 },
  coast: { hue: 220, reach: 60, chroma: 0.017 }, lavender: { hue: 315, reach: 45, chroma: 0.045 }, camp: { hue: 225, reach: 60, chroma: 0.045 },
};

export type SceneProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'> & {
  name: SceneName;
  /** Another main color, such as #2c5f4a. Light, shadows and accents stay. It needs WebGL and files from your own site; without them the scene keeps its own colors. */
  color?: string;
  /** The folder on your site that has the scene's files. */
  files?: string;
  /** False stops it. Left out, it moves unless the visitor asked for less motion or less data. */
  moving?: boolean;
  /** Which files: `auto` goes by the screen. Say it when the box has another shape than the screen. */
  shape?: 'auto' | 'wide' | 'tall';
  /** What the picture shows, for people who cannot see it. Leave it out when the scene is decoration. */
  label?: string;
  /** Shown on top of the scene. */
  children?: ReactNode;
};

/**
 * A paper world that folds open by itself: a picture at once, then a short film. It needs no theme, no style sheet and
 * no other component. Give it a height, or `position: fixed; inset: 0` to put it behind a page.
 */
export function Scene({ name, color, files = '/scenes', moving, shape = 'auto', label = '', children, style, ...rest }: SceneProps) {
  const stage = useRef<HTMLDivElement>(null), films = useRef<Films | null>(null);
  const [tall, setTall] = useState(shape === 'tall'), [calm, setCalm] = useState(true), [seen, setSeen] = useState(true), [plain, setPlain] = useState(false);
  const tint = useRef<Tint | null>(null), tinted = /^#[0-9a-f]{6}$/i.test(color ?? '') && !plain;
  const folder = files.replace(/\/$/, ''), file = (rest: string) => `${folder}/${name}-${rest}`;
  const play = (moving ?? !calm) && seen;

  useEffect(() => {
    const screen = matchMedia(tallScreen), motion = matchMedia('(prefers-reduced-motion: reduce)');
    const look = () => { setTall(shape === 'auto' ? screen.matches : shape === 'tall'); setCalm(!wantsMotion()); };
    look();
    screen.addEventListener('change', look); motion.addEventListener('change', look);
    return () => { screen.removeEventListener('change', look); motion.removeEventListener('change', look); };
  }, [shape]);

  // Out of sight, it rests.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const watch = new IntersectionObserver((entries) => setSeen(entries[entries.length - 1]!.isIntersecting));
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);

  // The films are loaded only when they are going to play.
  useEffect(() => () => { films.current?.stop(); films.current = null; }, [name, folder, tall]);
  useEffect(() => {
    if (play) (films.current ??= createFilms(stage.current!, (part) => file(`${tall ? 'tall' : 'wide'}-${part}.mp4`))).play();
    else films.current?.pause();
  }, [play, name, folder, tall]);

  useEffect(() => {
    if (!tinted) return;
    tint.current = createTint(stage.current!, mains[name], () => setPlain(true));
    if (!tint.current) setPlain(true);
    return () => { tint.current?.stop(); tint.current = null; };
  }, [tinted, name, folder]);
  useEffect(() => { if (tinted) tint.current?.color(color!); }, [tinted, color, name, folder]);

  // With another color, the canvas shows the scene. Its own colors would flash first, so the picture is there for screen readers only.
  const cover = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'inherit', opacity: tinted ? 0 : 1 } as const;
  return (
    <div {...rest} style={{ position: 'relative', overflow: 'hidden', objectPosition: '50% 45%', ...style }}>
      <div ref={stage} style={{ position: 'absolute', inset: 0, objectPosition: 'inherit' }}>
        <picture>
          {shape === 'auto' && <source media={tallScreen} srcSet={file('tall-1080.webp')} />}
          {shape === 'tall' ? <img src={file('tall-1080.webp')} alt={label} style={cover} /> : <img sizes="100vw" srcSet={`${file('wide-1440.webp')} 1440w, ${file('wide-2560.webp')} 2560w`} src={file('wide-1440.webp')} alt={label} style={cover} />}
        </picture>
      </div>
      {children !== undefined && <div style={{ position: 'relative', height: '100%' }}>{children}</div>}
    </div>
  );
}
