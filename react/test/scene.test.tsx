import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import * as library from '../src';
import { Scene, sceneNames } from '../src/Scene';
import { hueOf } from '../src/tint';

let less = false;
const play = vi.fn(() => Promise.resolve()), pause = vi.fn();
beforeEach(() => {
  less = false; play.mockClear(); pause.mockClear();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') && less, addEventListener() {}, removeEventListener() {} }));
  Object.assign(HTMLMediaElement.prototype, { play, pause, load() {} });
});
afterEach(cleanup);
const films = () => [...document.querySelectorAll('video')].map((video) => video.getAttribute('src'));

it('shows the picture and plays by itself, with the words on top', () => {
  render(<Scene name="coast"><h1>Hello</h1></Scene>);
  expect(document.querySelector('img')!.getAttribute('src')).toBe('/scenes/coast-wide-1440.webp');
  expect(films()).toEqual([null, '/scenes/coast-wide-open.mp4']);
  expect(play).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('heading', { name: 'Hello' })).toBeTruthy();
  expect(screen.queryByRole('img')).toBeNull();
});

it('fetches the second film only when the first is nearly over', () => {
  render(<Scene name="coast" />);
  const opening = document.querySelectorAll('video')[1]!, at = (time: number) => { Object.defineProperties(opening, { duration: { configurable: true, value: 8 }, currentTime: { configurable: true, value: time } }); opening.dispatchEvent(new Event('timeupdate')); };
  at(4); expect(films()[0]).toBeNull();
  at(6); expect(films()[0]).toBe('/scenes/coast-wide-loop.mp4');
});

it('stays a picture for someone who asked for less motion, unless the page says otherwise', () => {
  less = true;
  const { rerender } = render(<Scene name="camp" />);
  expect(films()).toEqual([]);
  rerender(<Scene name="camp" moving />);
  expect(films()).toHaveLength(2);
});

it('stops, goes on, and changes to another scene', () => {
  const { rerender, unmount } = render(<Scene name="village" files="./s/" shape="tall" label="A village" />);
  expect(screen.getByRole('img', { name: 'A village' }).getAttribute('src')).toBe('./s/village-tall-1080.webp');
  pause.mockClear();
  rerender(<Scene name="village" files="./s/" shape="tall" moving={false} />);
  expect(pause).toHaveBeenCalled();
  expect(films()).toHaveLength(2);
  rerender(<Scene name="forest" files="./s/" shape="tall" moving />);
  expect(films()).toEqual([null, './s/forest-tall-open.mp4']);
  unmount();
  expect(films()).toEqual([]);
});

it('keeps its own colors where the browser cannot recolor it', () => {
  HTMLCanvasElement.prototype.getContext = () => null;
  render(<Scene name="coast" color="#7b3fb5" />);
  expect(document.querySelector('canvas')).toBeNull();
  expect(document.querySelector('img')!.style.opacity).toBe('1');
});

it('reads the hue of a color', () => {
  const degrees = (color: string) => Math.round((((hueOf(color)[0] * 180) / Math.PI) + 360) % 360);
  expect([degrees('#ff0000'), degrees('#00ff00'), degrees('#0000ff')]).toEqual([29, 142, 264]);
  expect(hueOf('#808080')[1]).toBeLessThan(0.001);
});

it('is an entry of its own', () => expect(Object.keys(library)).not.toContain('Scene'));

it.each(sceneNames)('has all files for %s', (name) => {
  for (const part of ['wide-1440.webp', 'wide-2560.webp', 'wide-open.mp4', 'wide-loop.mp4', 'tall-1080.webp', 'tall-open.mp4', 'tall-loop.mp4']) expect(existsSync(`react/site/public/scenes/${name}-${part}`), part).toBe(true);
});
