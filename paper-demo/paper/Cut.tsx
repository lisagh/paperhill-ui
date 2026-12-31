/** Three layers of cut card. Decoration, so it is hidden from assistive technology. */
const Cut = ({ className }: { className: string }) => (
  <div className={className} aria-hidden="true"><b><i className="sheet" /></b><b><i className="sheet" /></b><b><i className="sheet" /></b></div>
);

/** Hills along the top of a Card. Part of paper.css. */
export const Hills = () => <Cut className="hills" />;

/** Two flowers on a Card. An option of its own: it needs flowers.css. */
export const Flowers = ({ place = 'corner' }: { place?: 'corner' | 'hills' }) => (
  <><Cut className={`flower ${place}-1`} /><Cut className={`flower ${place}-2`} /></>
);
