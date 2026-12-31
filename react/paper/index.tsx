/** Three layers of cut card. Decoration, so it is hidden from assistive technology. */
const Cut = ({ className }: { className: string }) => <div className={className} aria-hidden="true"><b><i className="ph-cut" /></b><b><i className="ph-cut" /></b><b><i className="ph-cut" /></b></div>;

/** Hills along the top of a Card. Part of paper.css. */
export const Hills = () => <Cut className="ph-hills" />;

/** Two flowers on a Card. An option of its own: it needs flowers.css. */
export const Flowers = ({ place = 'corner' }: { place?: 'corner' | 'hills' }) => <><Cut className={`ph-flower ph-${place}-1`} /><Cut className={`ph-flower ph-${place}-2`} /></>;
