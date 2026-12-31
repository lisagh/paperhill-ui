import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createFilms, tallScreen, wantsMotion, type Films } from './film';

export const sceneNames = ['village', 'mountain', 'forest', 'coast', 'lavender', 'camp'] as const;
export type SceneName = (typeof sceneNames)[number];

export type SceneProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  name: SceneName;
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
export function Scene({ name, files = '/scenes', moving, shape = 'auto', label = '', children, style, ...rest }: SceneProps) {
  const stage = useRef<HTMLDivElement>(null), films = useRef<Films | null>(null);
  const [tall, setTall] = useState(shape === 'tall'), [calm, setCalm] = useState(true), [seen, setSeen] = useState(true);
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

  const cover = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'inherit' } as const;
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
