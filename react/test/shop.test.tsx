import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { Shop } from '../site/templates/shop/Shop';

beforeAll(() => {
  window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
  HTMLMediaElement.prototype.play = async () => {}; HTMLMediaElement.prototype.pause = () => {}; HTMLMediaElement.prototype.load = () => {};
  HTMLDialogElement.prototype.showModal = function () { this.open = true; }; HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(cleanup);
const press = (name: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name })[0]!);
const type = (name: RegExp, value: string) => fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

it('sells a boat kit', async () => {
  const onOrder = vi.fn();
  render(<Shop onOrder={onOrder} />);
  press('Add to basket: Boat kit'); press('Add to basket: Boat kit'); press('Basket (2)'); press('Go to checkout'); press('Place the order');
  expect(screen.getByText(/Write your name/)).toBeTruthy();
  expect(onOrder).not.toHaveBeenCalled();
  type(/^Name/, 'Anna'); type(/^Email/, 'anna@example.com'); type(/^Address/, '1 Mill Path');
  press('Place the order');
  await waitFor(() => expect(screen.getByText(/We have your order/)).toBeTruthy());
  expect(onOrder).toHaveBeenCalledWith({ name: 'Anna', email: 'anna@example.com', address: '1 Mill Path', delivery: 'post', basket: { boat: 2 }, total: 32 });
  expect(screen.getAllByText('Basket (0)').length).toBe(1);
});

it('keeps the basket when an order fails', async () => {
  render(<Shop onOrder={() => Promise.reject(new Error('no server'))} />);
  press('Add to basket: Cutting mat'); press('Basket (1)'); press('Go to checkout');
  fireEvent.click(screen.getByRole('radio', { name: /pick it up/ }));
  type(/^Name/, 'Anna'); type(/^Email/, 'anna@example.com'); press('Place the order');
  await waitFor(() => expect(within(screen.getByRole('dialog')).getByText(/could not send/)).toBeTruthy());
  expect(screen.getAllByText('Basket (1)').length).toBe(1);
});

it('has no problems that axe can find', async () => {
  render(<Shop />);
  const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
  expect(violations.map((v) => v.id)).toEqual([]);
});
