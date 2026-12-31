import { useEffect, useRef, useState } from 'react';
import type { WorldProps } from './World';

/** What tools/record-layers.mjs writes: where each picture lies in the frame and in the common sheet. */
type Piece = { at: [number, number, number, number]; sheet: [number, number]; z: number; foot?: [number, number]; car?: number; hang?: [number, number, number] };
type Plan = { size: [number, number]; pieces: Piece[]; way?: [number, number, number][] };
type Hour = { back: CanvasImageSource; pieces: CanvasImageSource };

const hours = ['morning', 'day', 'sunset', 'night'];
const picture = async (src: string) => { const image = new Image(); image.src = src; await image.decode(); return image; };

/**
 * The scene for phones and tablets: the same paper, but cut out and lit beforehand (tools/record-layers.mjs). Here the pictures
 * are only put on top of each other and bent, on one flat canvas. That takes a small part of the memory of the 3D scene.
 */
export function Layers({ name, title, over, gusts, hour, moving, onState, onPlay }: WorldProps) {
  const canvas = useRef<HTMLCanvasElement>(null), [ready, setReady] = useState(false);
  const wish = useRef({ hour, moving }), wind = useRef<{ across: () => void; wake: () => void }>(null);
  wish.current = { hour, moving };
  useEffect(() => { wind.current?.wake(); }, [hour, moving, ready]);
  useEffect(() => { if (gusts) wind.current?.across(); }, [gusts]);
  useEffect(() => {
    const box = canvas.current!, g = box.getContext('2d')!, stop = new AbortController(), signal = stop.signal;
    const upright = matchMedia('(max-aspect-ratio: 4/5)');
    let frame = 0, turn = 0;
    const begin = async () => {
      const mine = ++turn, file = `./layers/${name}-${upright.matches ? 'tall' : 'wide'}`;
      const load = async (at: number): Promise<Hour> => { const [back, pieces] = await Promise.all([picture(`${file}-${hours[at]}-back.webp`), picture(`${file}-${hours[at]}-pieces.webp`)]); return { back, pieces }; };
      const first = Math.round(wish.current.hour), light: (Hour | undefined)[] = [];
      const [plan, now] = await Promise.all([fetch(`${file}.json`, { signal }).then((answer) => answer.json() as Promise<Plan>), load(first)]);
      // The film unfolds the paper first. This takes its place when everything stands.
      await new Promise((next) => setTimeout(next, Math.max(0, 4500 - performance.now())));
      if (signal.aborted || mine !== turn) return;
      light[first] = now;
      const [w, h] = plan.size, unit = h / 1000;
      const bends = plan.pieces.map(() => ({ bend: 0, speed: 0 })), swings = Array.from({ length: 6 }, () => ({ bend: 0, speed: 0 }));
      const near = Math.max(...plan.pieces.map((one) => one.z)), far = Math.min(...plan.pieces.map((one) => one.z));
      const gust = { x: 0, y: 0, power: 0, side: 1 };
      let front = Infinity, busy = 0, mixed: { at: number; sheet: Hour } | undefined, time = 0, last = 0, shown = first, look = 0, turned = 0;
      const flakes = Array.from({ length: 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, size: (1.5 + Math.random() * 3.5) * unit, fall: 40 + Math.random() * 50, phase: Math.random() * 7 }));
      const fit = () => { const ratio = Math.min(devicePixelRatio, 1.6); box.width = Math.round(box.clientWidth * ratio); box.height = Math.round(box.clientHeight * ratio); };
      fit(); new ResizeObserver(() => { if (!signal.aborted) { fit(); draw(); } }).observe(box);

      /** Stiff and with little damping, so that paper trembles before it rests. */
      const spring = (one: { bend: number; speed: number }, push: number, dt: number, stiff: number, damp: number) => { for (let i = 0; i < 4; i++) { one.speed += (push - stiff * one.bend - damp * one.speed) * dt / 4; one.bend += one.speed * dt / 4; } return one.bend; };
      const push = (x: number, y: number, reach: number) => gust.side * gust.power * Math.exp(-((x - gust.x) ** 2 + (y - gust.y) ** 2) / (reach * unit) ** 2) + (front < w * 1.4 ? Math.exp(-(((x - front) / (120 * unit)) ** 2)) : 0);
      const step = (dt: number) => {
        time += dt; front += dt * w * 1.3; gust.power *= Math.exp(-dt * 5); turned += (look - turned) * Math.min(1, dt * 4);
        plan.pieces.forEach((one, i) => { if (one.foot) spring(bends[i]!, 34 * push(one.at[0] + one.at[2] / 2, one.at[1] + one.at[3] / 2, 130), dt, 70, 3.2); });
        const way = plan.way; if (way) swings.forEach((one, i) => { const at = way[Math.floor(((i + time / 6) % 6) / 6 * way.length)]!; spring(one, 9 * push(at[0], at[1] + at[2] / 2, 130), dt, 14, 0.9); });
        for (const flake of flakes) { flake.y += flake.fall * unit * dt; flake.x += (Math.sin(time + flake.phase) * 14 + 420 * push(flake.x, flake.y, 160)) * unit * dt; if (flake.y > h) { flake.y = -10; flake.x = Math.random() * w; } }
      };
      const paint = (sheet: Hour) => {
        g.drawImage(sheet.back, 0, 0, w, h);
        let hung = !plan.way;
        // The cars go behind everything that stands in front of the rope.
        const cars = () => { hung = true; const way = plan.way!;
          swings.forEach((one, i) => {
            const at = ((i + time / 6) % 6) / 6 * (way.length - 1), a = way[Math.floor(at)]!, b = way[Math.min(way.length - 1, Math.floor(at) + 1)]!, k = at % 1;
            const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, tall = a[2] + (b[2] - a[2]) * k, car = plan.pieces.find((piece) => piece.car === i % 2);
            if (!car || x < -200 || x > w + 200) return;
            const [ax, ay, aw, ah] = car.at, [hx, hy, ht] = car.hang!, size = tall / ht;
            g.save(); g.translate(x, y); g.rotate(-Math.max(-0.7, Math.min(0.7, one.bend))); g.scale(size, size); g.drawImage(sheet.pieces, car.sheet[0], car.sheet[1], aw, ah, ax - hx, ay - hy, aw, ah); g.restore();
          }); };
        plan.pieces.forEach((one, i) => {
          if (one.car !== undefined) return;
          if (!hung && one.z > -13.3) cars();
          const [x, y, pw, ph] = one.at, [fx, fy] = one.foot!, bend = Math.max(-0.45, Math.min(0.45, bends[i]!.bend + Math.sin(time * 1.3 + fx) * 0.008));
          // It leans from its foot, and gets a little lower. What is nearer moves more when one looks around.
          g.save(); g.translate(fx + turned * (one.z - far) / (near - far || 1) * 9 * unit, fy); g.transform(1, 0, -bend, 1 - bend * bend * 0.5, 0, 0);
          g.drawImage(sheet.pieces, one.sheet[0], one.sheet[1], pw, ph, x - fx, y - fy, pw, ph); g.restore();
        });
        if (!hung) cars();
      };
      /** Between two hours everything would be drawn twice. Once the sun rests there, the two are mixed for good. */
      const mix = (a: Hour, b: Hour, k: number): Hour => {
        const both = (one: CanvasImageSource, two: CanvasImageSource) => {
          const { naturalWidth, naturalHeight } = one as HTMLImageElement, sheet = document.createElement('canvas'); sheet.width = naturalWidth; sheet.height = naturalHeight;
          const c = sheet.getContext('2d')!; c.globalAlpha = 1 - k; c.drawImage(one, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.drawImage(two, 0, 0); return sheet;
        };
        return { back: both(a.back, b.back), pieces: both(a.pieces, b.pieces) };
      };
      const draw = () => {
        const from = Math.max(0, Math.min(3, Math.floor(shown))), to = Math.min(3, from + 1), k = shown - from, a = light[from], b = light[to];
        g.setTransform(box.width / w, 0, 0, box.height / h, 0, 0); g.globalAlpha = 1;
        if (mixed && mixed.at !== shown) mixed = undefined;
        if (!mixed && a && b && k > 0.01 && shown === wish.current.hour && performance.now() > busy) mixed = { at: shown, sheet: mix(a, b, k) };
        paint(mixed?.sheet ?? a ?? b ?? now); if (!mixed && a && b && k > 0.01) { g.globalAlpha = k; paint(b); }
        g.globalAlpha = 0.9; g.fillStyle = '#fff'; for (const flake of flakes) { g.beginPath(); g.ellipse(flake.x, flake.y, flake.size, flake.size * (0.5 + 0.5 * Math.abs(Math.sin(time * 2 + flake.phase))), flake.phase, 0, 7); g.fill(); }
      };
      const run = (at: number) => {
        frame = 0; if (signal.aborted || mine !== turn) return;
        // Falling snow needs few pictures. Only what someone does gets them all: that keeps a phone cool.
        if (last && at - last < (at < busy || shown !== wish.current.hour ? 15 : 40)) { frame = requestAnimationFrame(run); return; }
        const dt = Math.min(0.06, (at - (last || at)) / 1000), left = wish.current.hour - shown; last = at;
        shown += Math.abs(left) < 0.01 ? left : left * Math.min(1, (dt || 0.016) * 9);
        if (wish.current.moving) step(dt);
        draw();
        if (!document.hidden && (wish.current.moving || shown !== wish.current.hour)) frame = requestAnimationFrame(run); else last = 0;
      };
      const wake = () => { if (!frame && !signal.aborted) frame = requestAnimationFrame(run); };
      wind.current = { wake, across: () => { front = -w * 0.2; stir(); } };
      const stir = () => { busy = performance.now() + 2500; };
      document.addEventListener('visibilitychange', wake, { signal });

      let before: { x: number; y: number; time: number } | null = null;
      const place = over?.current ?? window, where = (event: PointerEvent) => { const b = box.getBoundingClientRect(); return { x: (event.clientX - b.left) / b.width * w, y: (event.clientY - b.top) / b.height * h, time: event.timeStamp }; };
      place.addEventListener('pointermove', (event) => {
        const spot = where(event as PointerEvent); stir();
        if (before) { const dx = spot.x - before.x, speed = Math.hypot(dx, spot.y - before.y) / unit / Math.max(8, spot.time - before.time); gust.x = spot.x; gust.y = spot.y; gust.side = Math.sign(dx) || gust.side; gust.power = Math.min(1, gust.power + speed * 0.3); look = 0.5 - spot.x / w; }
        before = spot;
      }, { passive: true, signal });
      place.addEventListener('pointerdown', (event) => {
        if ((event.target as Element).closest('.ph-card, header, footer, button, a, input, label')) return;
        const spot = where(event as PointerEvent); before = spot; stir(); Object.assign(gust, { x: spot.x, y: spot.y, power: 2, side: spot.x > w / 2 ? -1 : 1 }); onPlay?.();
      }, { signal });

      wake(); setReady(true); onState('ready');
      // The other hours come one by one, so that the sun can be pulled at once.
      for (const at of [0, 1, 2, 3].sort((a, b) => Math.abs(a - first) - Math.abs(b - first))) if (!light[at] && !signal.aborted && mine === turn) { light[at] = await load(at); wake(); }
    };
    const go = () => { begin().catch((error) => { if (!signal.aborted) { console.error(error); onState('failed'); } }); };
    go(); upright.addEventListener('change', go, { signal });
    return () => { stop.abort(); cancelAnimationFrame(frame); wind.current = null; };
  }, [name, over, onState, onPlay]);
  return <canvas ref={canvas} role="img" aria-label={title} className={ready ? 'world ready' : 'world'} />;
}
