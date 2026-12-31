import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { Button } from '../src';
import type { SceneName } from '../src/Scene';
import type { Order, State } from './live/live';

export type Play = { hour: number; moving: boolean };
type WorldProps = Play & {
  name: SceneName; title: string;
  /** The film shows the same scene, so it starts with everything standing. */
  standing?: boolean;
  /** The visitor asked for it, so it stays even where it is slow. */
  asked?: boolean;
  /** Pointers over this element make the wind. Left out: the whole window. */
  over?: RefObject<HTMLElement | null>;
  /** Goes up by one for a gust from one side to the other. */
  gusts: number;
  onState: (state: State, speed?: number) => void;
  /** The visitor blew at the scene. */
  onPlay?: () => void;
};

/** A phone has little memory for pictures: they are printed smaller there. */
const light = matchMedia('(pointer: coarse)').matches ? '&light&res=0.45' : '';

/** The scene, drawn by the visitor's own computer (live/live.ts). */
export function World({ name, title, standing, asked, over, gusts, hour, moving, onState, onPlay }: WorldProps) {
  const frame = useRef<HTMLIFrameElement>(null), [ready, setReady] = useState(false);
  const send = (order: Order) => frame.current?.contentWindow?.postMessage(order, location.origin);
  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data.state === 'ready') setReady(true);
      onState(event.data.state, event.data.speed);
    };
    addEventListener('message', listen);
    return () => removeEventListener('message', listen);
  }, [onState]);
  useEffect(() => { if (ready) send({ set: { hour, moving } }); }, [ready, hour, moving]);
  useEffect(() => { if (ready && gusts) send({ gust: 'across' }); }, [gusts]);
  useEffect(() => {
    if (!ready || !moving) return;
    const place: HTMLElement | Window = over?.current ?? window;
    let last: { x: number; y: number; time: number } | null = null;
    const at = (event: globalThis.PointerEvent) => { const box = frame.current!.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top, time: event.timeStamp }; };
    const stir = (event: Event) => {
      const now = at(event as globalThis.PointerEvent), dx = last ? now.x - last.x : 0, dy = last ? now.y - last.y : 0;
      send({ stir: { x: now.x, y: now.y, dx, speed: last ? Math.hypot(dx, dy) / Math.max(8, now.time - last.time) : 0 } });
      last = now;
    };
    // A click on a card or a button is not meant for the scene.
    const blow = (event: Event) => { if (!(event.target as Element).closest('.ph-card, header, footer, button, a, input, label')) { const { x, y } = at(event as globalThis.PointerEvent); send({ gust: { x, y } }); onPlay?.(); } };
    place.addEventListener('pointermove', stir, { passive: true }); place.addEventListener('pointerdown', blow);
    return () => { place.removeEventListener('pointermove', stir); place.removeEventListener('pointerdown', blow); };
  }, [ready, moving, over, onPlay]);
  return <iframe ref={frame} src={`./live/index.html?scene=${name}${standing ? '&standing' : ''}${asked ? '&asked' : ''}${light}`} title={title} tabIndex={-1} className={ready ? 'world ready' : 'world'} />;
}

const hours = ['Morning', 'Day', 'Sunset', 'Night'];

/** What one can do in the scene, in the scene: a sun to pull across the sky, and a button that blows. Both work with the keyboard. */
export function Sky({ hour, onHour, onGust }: { hour: number; onHour: (hour: number) => void; onGust: () => void }) {
  const night = hour > 2.4;
  // The slider is for the keyboard and screen readers. A finger on its picture is followed here: Safari on iPhone takes only the thumb.
  const pull = (event: PointerEvent<HTMLInputElement>) => {
    if (event.type === 'pointerdown') event.currentTarget.setPointerCapture(event.pointerId); else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    onHour(Math.round(Math.max(0, Math.min(1, (event.clientX - box.left - 30) / (box.width - 60))) * 60) / 20);
  };
  return (
    <div className="sky" style={{ '--t': hour / 3 } as CSSProperties}>
      <div className="arc">
        <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 58 Q150 -54 300 58" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
        <input type="range" min={0} max={3} step={0.05} value={hour} aria-label="Time of day" aria-valuetext={hours[Math.round(hour)]} onChange={(event) => onHour(Number(event.target.value))} onPointerDown={pull} onPointerMove={pull} />
        <svg className="sun" viewBox="-32 -32 64 64" aria-hidden="true">
          {night
            ? <><circle r="22" fill="#f4ecd2" /><circle cx="-7" cy="-5" r="4.500" fill="#dccfa8" /><circle cx="8" cy="7" r="3" fill="#dccfa8" /><circle cx="6" cy="-11" r="2" fill="#dccfa8" /></>
            : <>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M-4.500 -19 L0 -31 L4.500 -19z" fill="#f08a3c" />)}<circle r="20" fill="#f7b23f" /><circle r="14.500" fill="#fbcb62" /></>}
        </svg>
      </div>
      <Button variant="secondary" onClick={onGust}><svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden="true"><path d="M2 7h8.500a2.300 2.300 0 1 0-2.200-3M2 10.500h11.500a2.200 2.200 0 1 1-2.100 2.900M2 14h5" /></svg>Blow</Button>
    </div>
  );
}
