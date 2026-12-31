import type { ReactNode } from 'react';
import { Card, type CardProps } from './Content';
import { cx } from './util';

export type HeroProps = {
  /** What this site or page is, in a few words. */
  title: string;
  /** One or two sentences below it. */
  text?: string;
  /** One or two buttons. */
  actions?: ReactNode;
  /** Fills the space behind the card: a Scene from paperhill-ui/scene, or a picture. */
  background?: ReactNode;
  /** Where the card lies. */
  place?: 'start' | 'center';
  headingLevel?: CardProps['headingLevel'];
  layers?: CardProps['layers'];
  /** More, between the text and the buttons. */
  children?: ReactNode;
  className?: string;
};

/** The first thing on a page. The words lie on a sheet, so they can be read on any background. */
export const Hero = ({ title, text, actions, background, place = 'start', headingLevel = 1, layers = 2, children, className }: HeroProps) => (
  <div className={cx('ph-hero', className)} data-place={place} data-filled={background ? true : undefined}>
    {background && <div className="ph-hero-back">{background}</div>}
    <Card title={title} headingLevel={headingLevel} layers={layers}>
      {text && <p className="ph-hero-text">{text}</p>}
      {children}
      {actions && <div className="ph-actions">{actions}</div>}
    </Card>
  </div>
);
